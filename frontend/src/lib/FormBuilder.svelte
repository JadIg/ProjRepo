<script>
  import { createEventDispatcher, onMount } from "svelte";
  import { get } from "svelte/store";
  import { currentUser } from "../stores/authStore.js";

  const dispatch = createEventDispatcher();

  export let apiUrl = "http://localhost:5000";
  export let tenantId = null;
  export let editMode = false;
  export let formId = null;

  // Form State
  let form = {
    title: "",
    description: "",
    isPublished: false,
    isPublic: true,
    startDate: null,
    endDate: null,
    oneSubmissionPerUser: false,
    tenantId: tenantId,
  };

  // Questions State
  let questions = [];
  let questionTypes = [
    "Text",
    "Textarea",
    "Radio",
    "Checkbox",
    "Dropdown",
    "Number",
    "Date",
    "Time",
    "YesNo",
    "Rating",
    "Email",
  ];

  // UI State
  let loading = false;
  let message = { type: "", text: "" };
  let draggedIndex = null;
  let newQuestionType = "Text";

  // Load form data if in edit mode
  onMount(async () => {
    if (editMode && formId) {
      await loadFormData();
    }
  });

  async function loadFormData() {
    loading = true;
    try {
      const res = await fetch(`${apiUrl}/forms/${formId}`);
      if (!res.ok) throw new Error("Failed to load form");

      const data = await res.json();

      form = {
        title: data.title,
        description: data.description || "",
        isPublished: data.isPublished,
        isPublic: data.isPublic,
        startDate: data.startDate
          ? new Date(data.startDate).toISOString().slice(0, 16)
          : null,
        endDate: data.endDate
          ? new Date(data.endDate).toISOString().slice(0, 16)
          : null,
        oneSubmissionPerUser: data.oneSubmissionPerUser,
        tenantId: data.tenantId,
      };

      questions = data.questions.map((q) => ({
        id: q.id,
        label: q.label,
        type: q.type,
        isRequired: q.isRequired,
        options: q.options || "",
        helpText: q.helpText || "",
        placeholder: q.placeholder || "",
        defaultValue: q.defaultValue || "",
        validationRules: q.validationRules || "",
      }));
    } catch (error) {
      message = { type: "error", text: "Failed to load form data" };
    } finally {
      loading = false;
    }
  }

  // Add a new question
  function addQuestion(type = "Text") {
    const newQuestion = {
      id: Date.now(), // Temporary ID for UI
      label: "",
      type: type,
      isRequired: false,
      options: "",
      helpText: "",
      placeholder: "",
      defaultValue: "",
      validationRules: "",
    };
    questions = [...questions, newQuestion];
  }

  // Remove a question
  function removeQuestion(index) {
    questions = questions.filter((_, i) => i !== index);
  }

  // Duplicate a question
  function duplicateQuestion(index) {
    const original = questions[index];
    const duplicate = {
      ...original,
      id: Date.now(),
      label: original.label + " (Copy)",
    };
    questions = [
      ...questions.slice(0, index + 1),
      duplicate,
      ...questions.slice(index + 1),
    ];
  }

  // Move question up
  function moveUp(index) {
    if (index === 0) return;
    const temp = questions[index];
    questions[index] = questions[index - 1];
    questions[index - 1] = temp;
    questions = [...questions];
  }

  // Move question down
  function moveDown(index) {
    if (index === questions.length - 1) return;
    const temp = questions[index];
    questions[index] = questions[index + 1];
    questions[index + 1] = temp;
    questions = [...questions];
  }

  // Drag and Drop handlers
  function handleDragStart(event, index) {
    draggedIndex = index;
    event.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function handleDrop(event, dropIndex) {
    event.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const draggedItem = questions[draggedIndex];
    const newQuestions = questions.filter((_, i) => i !== draggedIndex);
    newQuestions.splice(dropIndex, 0, draggedItem);
    questions = newQuestions;
    draggedIndex = null;
  }

  // Validate form
  function validateForm() {
    if (!form.title.trim()) {
      message = { type: "error", text: "Form title is required" };
      return false;
    }

    if (questions.length === 0) {
      message = { type: "error", text: "Add at least one question" };
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.label.trim()) {
        message = { type: "error", text: `Question ${i + 1} needs a label` };
        return false;
      }

      if (
        (q.type === "Rating" ||
          q.type === "Dropdown" ||
          q.type === "Radio" ||
          q.type === "Checkbox") &&
        !q.options.trim()
      ) {
        message = { type: "error", text: `Question ${i + 1} needs options` };
        return false;
      }
    }

    return true;
  }

  // Submit form
  async function handleSubmit() {
    if (!validateForm()) return;

    loading = true;
    message = { type: "", text: "" };

    const user = get(currentUser);

    // Prepare payload with proper date formatting
    const payload = {
      ...form,
      tenantId: tenantId,
      createdBy: user?.userId,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
      questions: questions.map((q) => ({
        label: q.label,
        type: q.type,
        isRequired: q.isRequired,
        options: q.options || null,
        helpText: q.helpText || "",
        placeholder: q.placeholder || "",
        defaultValue: q.defaultValue || "",
        validationRules: q.validationRules || "",
      })),
    };

    try {
      const url = editMode ? `${apiUrl}/forms/${formId}` : `${apiUrl}/forms`;
      const method = editMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const savedForm = await res.json();
        const successMsg = editMode
          ? "✅ Form updated successfully!"
          : "✅ Form created successfully!";
        message = { type: "success", text: successMsg };
        setTimeout(() => {
          if (editMode) {
            dispatch("formUpdated", savedForm);
          } else {
            dispatch("formCreated", savedForm);
          }
        }, 1000);
      } else {
        const errText = await res.text();
        message = {
          type: "error",
          text: errText || `Failed to ${editMode ? "update" : "create"} form`,
        };
      }
    } catch (error) {
      message = { type: "error", text: "Network error. Please try again." };
    } finally {
      loading = false;
    }
  }

  // Cancel
  function handleCancel() {
    dispatch("cancel");
  }

  // Get placeholder text for options based on type
  function getOptionsPlaceholder(type) {
    if (type === "Rating") return "e.g. 1-5 or 1-10";
    if (type === "Dropdown" || type === "Radio" || type === "Checkbox")
      return "e.g. Option1, Option2, Option3";
    return "";
  }
</script>

<div
  class="bg-white rounded-xl shadow-lg max-w-5xl mx-auto my-8 flex flex-col max-h-[calc(100vh-150px)] text-gray-800"
>
  <div class="p-8 border-b border-gray-200 flex justify-between items-start">
    <div>
      <h2 class="m-0 mb-2 text-3xl font-bold text-gray-800">
        {editMode ? "✏️ Edit Form" : "🎨 Create New Form"}
      </h2>
      <p class="m-0 text-gray-600 text-sm">
        {editMode
          ? "Update your form settings and questions"
          : "Design your form with custom questions and settings"}
      </p>
    </div>
    <button
      class="bg-gray-50 border border-gray-200 w-9 h-9 rounded-lg cursor-pointer text-xl text-gray-600 transition hover:bg-gray-100 hover:text-gray-800"
      on:click={handleCancel}>✕</button
    >
  </div>

  {#if message.text}
    <div
      class="mx-8 py-4 px-5 rounded-lg font-medium {message.type === 'success'
        ? 'bg-green-100 text-green-800 border-l-4 border-green-600'
        : 'bg-red-100 text-red-800 border-l-4 border-red-600'}"
    >
      {message.text}
    </div>
  {/if}

  <div class="flex-1 overflow-y-auto p-8">
    <!-- Form Settings Section -->
    <div class="mb-10">
      <h3 class="text-xl font-semibold text-gray-800 m-0 mb-6">
        📋 Form Settings
      </h3>

      <div class="mb-5 flex-1">
        <label
          for="form-title"
          class="block mb-2 font-semibold text-gray-700 text-sm"
          >Form Title <span class="text-red-600">*</span></label
        >
        <input
          type="text"
          id="form-title"
          class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
          bind:value={form.title}
          placeholder="e.g. Customer Satisfaction Survey"
          required
        />
      </div>

      <div class="mb-5 flex-1">
        <label
          for="form-desc"
          class="block mb-2 font-semibold text-gray-700 text-sm"
          >Description</label
        >
        <textarea
          id="form-desc"
          class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 resize-y font-inherit focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
          bind:value={form.description}
          placeholder="Brief description of what this form is about..."
          rows="3"
        ></textarea>
      </div>

      <div class="flex gap-4 mb-5">
        <div class="mb-5 flex-1">
          <label
            for="start-date"
            class="block mb-2 font-semibold text-gray-700 text-sm"
            >Start Date</label
          >
          <input
            type="datetime-local"
            id="start-date"
            class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
            bind:value={form.startDate}
          />
        </div>

        <div class="mb-5 flex-1">
          <label
            for="end-date"
            class="block mb-2 font-semibold text-gray-700 text-sm"
            >End Date</label
          >
          <input
            type="datetime-local"
            id="end-date"
            class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
            bind:value={form.endDate}
          />
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <label
          class="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
        >
          <input
            type="checkbox"
            class="w-[18px] h-[18px] cursor-pointer"
            bind:checked={form.isPublished}
          />
          <span>Publish immediately</span>
        </label>

        <label
          class="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
        >
          <input
            type="checkbox"
            class="w-[18px] h-[18px] cursor-pointer"
            bind:checked={form.isPublic}
          />
          <span>Allow anonymous submissions</span>
        </label>

        <label
          class="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
        >
          <input
            type="checkbox"
            class="w-[18px] h-[18px] cursor-pointer"
            bind:checked={form.oneSubmissionPerUser}
          />
          <span>Limit to one submission per user</span>
        </label>
      </div>
    </div>

    <!-- Questions Section -->
    <div class="mb-10">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-xl font-semibold text-gray-800 m-0">
          ❓ Questions ({questions.length})
        </h3>
        <div class="flex gap-2">
          <select
            class="border-2 border-slate-300 rounded-lg py-2 px-3 text-sm font-semibold text-slate-700 bg-white focus:outline-none focus:border-slate-500"
            bind:value={newQuestionType}
          >
            {#each questionTypes as type}
              <option value={type}>{type}</option>
            {/each}
          </select>
          <button
            class="bg-gradient-to-r from-slate-500 to-slate-700 text-white border-none py-2 px-4 rounded-lg text-sm font-semibold cursor-pointer transition hover:-translate-y-px hover:shadow-md"
            on:click={() => addQuestion(newQuestionType)}
          >
            + Add Question
          </button>
        </div>
      </div>

      {#if questions.length === 0}
        <div
          class="text-center py-12 px-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300"
        >
          <span class="text-5xl block mb-4">📝</span>
          <p class="text-gray-600 m-0">
            No questions yet. Click the buttons above to add questions.
          </p>
        </div>
      {:else}
        <div class="flex flex-col gap-6">
          {#each questions as question, index (question.id)}
            <div
              class="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 transition cursor-move hover:border-gray-300 hover:shadow-sm"
              draggable="true"
              on:dragstart={(e) => handleDragStart(e, index)}
              on:dragover={handleDragOver}
              on:drop={(e) => handleDrop(e, index)}
            >
              <div class="flex items-center gap-3 mb-5">
                <div
                  class="bg-gradient-to-r from-slate-500 to-slate-700 text-white py-1.5 px-3 rounded-md font-bold text-sm"
                >
                  Q{index + 1}
                </div>
                <div
                  class="bg-white text-slate-500 py-1.5 px-3 rounded-md font-bold text-[0.8125rem] border border-gray-200"
                >
                  {question.type}
                </div>
                <div class="ml-auto flex gap-2">
                  <button
                    class="bg-white border border-gray-200 py-1.5 px-2.5 rounded-md cursor-pointer text-sm transition text-gray-700 hover:bg-gray-100 hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                    on:click={() => moveUp(index)}
                    disabled={index === 0}
                    title="Move up"
                  >
                    ↑
                  </button>
                  <button
                    class="bg-white border border-gray-200 py-1.5 px-2.5 rounded-md cursor-pointer text-sm transition text-gray-700 hover:bg-gray-100 hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                    on:click={() => moveDown(index)}
                    disabled={index === questions.length - 1}
                    title="Move down"
                  >
                    ↓
                  </button>
                  <button
                    class="bg-white border border-gray-200 py-1.5 px-2.5 rounded-md cursor-pointer text-sm transition text-gray-700 hover:bg-gray-100 hover:scale-105"
                    on:click={() => duplicateQuestion(index)}
                    title="Duplicate"
                  >
                    📋
                  </button>
                  <button
                    class="bg-white border border-gray-200 py-1.5 px-2.5 rounded-md cursor-pointer text-sm transition text-gray-700 hover:bg-red-100 hover:border-red-300 hover:scale-105"
                    on:click={() => removeQuestion(index)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div class="pt-4 border-t border-gray-200">
                <div class="mb-5 flex-1">
                  <label class="block mb-2 font-semibold text-gray-700 text-sm"
                    >Question Label <span class="text-red-600">*</span></label
                  >
                  <input
                    type="text"
                    class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
                    bind:value={question.label}
                    placeholder="Enter your question here..."
                  />
                </div>

                <div class="flex gap-4 mb-5">
                  <div class="mb-5 flex-1">
                    <label
                      class="block mb-2 font-semibold text-gray-700 text-sm"
                      >Question Type</label
                    >
                    <select
                      class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
                      bind:value={question.type}
                    >
                      {#each questionTypes as type}
                        <option value={type}>{type}</option>
                      {/each}
                    </select>
                  </div>

                  {#if ["Rating", "Dropdown", "Radio", "Checkbox"].includes(question.type)}
                    <div class="mb-5 flex-1">
                      <label
                        class="block mb-2 font-semibold text-gray-700 text-sm"
                        >Options <span class="text-red-600">*</span></label
                      >
                      <input
                        type="text"
                        class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
                        bind:value={question.options}
                        placeholder={getOptionsPlaceholder(question.type)}
                      />
                    </div>
                  {/if}
                </div>

                <div class="flex gap-4 mb-5">
                  <div class="mb-5 flex-1">
                    <label
                      class="block mb-2 font-semibold text-gray-700 text-sm"
                      >Help Text</label
                    >
                    <input
                      type="text"
                      class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
                      bind:value={question.helpText}
                      placeholder="Additional guidance for this question..."
                    />
                  </div>

                  {#if question.type === "Text"}
                    <div class="mb-5 flex-1">
                      <label
                        class="block mb-2 font-semibold text-gray-700 text-sm"
                        >Placeholder</label
                      >
                      <input
                        type="text"
                        class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base transition bg-white text-gray-800 focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10"
                        bind:value={question.placeholder}
                        placeholder="Placeholder text..."
                      />
                    </div>
                  {/if}
                </div>

                <div class="flex flex-col gap-3">
                  <label
                    class="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      class="w-[18px] h-[18px] cursor-pointer"
                      bind:checked={question.isRequired}
                    />
                    <span>Required field</span>
                  </label>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- Footer Actions -->
  <div
    class="py-6 px-8 border-t border-gray-200 flex justify-end gap-4 bg-gray-50"
  >
    <button
      class="py-3 px-6 border-2 border-slate-500 rounded-lg text-base font-semibold cursor-pointer transition bg-white text-slate-500 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
      on:click={handleCancel}
      disabled={loading}
    >
      Cancel
    </button>
    <button
      class="py-3 px-6 border-none rounded-lg text-base font-semibold cursor-pointer transition bg-gradient-to-r from-slate-500 to-slate-700 text-white hover:-translate-y-px hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
      on:click={handleSubmit}
      disabled={loading || questions.length === 0}
    >
      {loading
        ? editMode
          ? "Updating..."
          : "Creating..."
        : editMode
          ? "Update Form"
          : "Create Form"}
    </button>
  </div>
</div>
