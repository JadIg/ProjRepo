<script>
  import {
    selectedForm,
    formsMessage,
    submitSelectedForm,
    openForm,
  } from "../stores/formsStore.js";
  import { currentUser } from "../stores/authStore.js";
  import { clearSelection } from "../stores/formsStore.js";

  export let params = {};
  export let navigate;
  let answers = {};
  let currentFormId = null;

  $: if (params.id && params.id !== currentFormId) {
    currentFormId = params.id;
    openForm(params.id);
  }
  $: if ($selectedForm) initializeAnswers();

  function initializeAnswers() {
    answers = {};
    $selectedForm.questions?.forEach((q) => {
      answers[q.id] = q.defaultValue || "";
    });
  }

  function handleCancel() {
    clearSelection();
    navigate("/");
  }

  function getOptions(optString, type) {
    if (!optString) return [];
    if (optString.includes("-") && type === "Rating") {
      const [min, max] = optString.split("-").map(Number);
      return Array.from({ length: max - min + 1 }, (_, i) =>
        (i + min).toString(),
      );
    }
    return optString.split(",").map((s) => s.trim());
  }

  async function handleSubmit() {
    // Validate required
    const missing = $selectedForm.questions
      .filter((q) => q.isRequired && (!answers[q.id] || answers[q.id] === ""))
      .map((q) => q.label);
    if (missing.length) {
      formsMessage.set({
        type: "error",
        text: `Fill required: ${missing.join(", ")}`,
      });
      return;
    }
    const success = await submitSelectedForm(answers);
    if (success) {
      formsMessage.set({
        type: "success",
        text: "Form submitted successfully!",
      });
      setTimeout(() => navigate(`/forms/${$selectedForm.id}/stats`), 1200);
    }
  }
</script>

{#if !$selectedForm}
  <div class="p-8 text-center text-gray-600">No form selected.</div>
{:else}
  <div class="max-w-3xl mx-auto my-8 px-8">
    <div class="flex justify-between items-start mb-8 gap-4">
      <div>
        <h2 class="m-0 mb-2 text-3xl font-bold text-gray-800">
          {$selectedForm.title}
        </h2>
        <p class="m-0 text-gray-600 text-base">
          {$selectedForm.description || "Please fill out the form."}
        </p>
      </div>
      {#if $selectedForm.isPublished}<span
          class="py-1.5 px-3 rounded-lg text-[0.65rem] font-semibold h-fit bg-green-100 text-green-800"
          >Live Form</span
        >{:else}<span
          class="py-1.5 px-3 rounded-lg text-[0.65rem] font-semibold h-fit bg-red-100 text-red-800"
          >Draft</span
        >{/if}
    </div>
    {#if $formsMessage.text}
      <div
        class="py-3.5 px-4 rounded-lg font-medium mb-6 {$formsMessage.type ===
        'success'
          ? 'bg-green-100 text-green-800 border-l-4 border-green-600'
          : 'bg-red-100 text-red-800 border-l-4 border-red-600'}"
      >
        {$formsMessage.text}
      </div>
    {/if}
    <form class="flex flex-col gap-5" on:submit|preventDefault={handleSubmit}>
      {#each $selectedForm.questions as q, idx}
        <div class="bg-white py-5 px-5 rounded-lg shadow-sm">
          <label class="block text-base font-semibold text-gray-800 mb-2"
            ><span class="text-slate-500 mr-1.5">{idx + 1}.</span
            >{q.label}{#if q.isRequired}<span class="text-red-600 ml-1">*</span
              >{/if}</label
          >
          {#if q.helpText}<p class="my-1 mb-3.5 text-gray-600 text-sm">
              {q.helpText}
            </p>{/if}
          {#if q.type === "Text"}
            <input
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              type="text"
              bind:value={answers[q.id]}
              placeholder={q.placeholder || "Answer..."}
              required={q.isRequired}
            />
          {:else if q.type === "Textarea"}
            <textarea
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              rows="4"
              bind:value={answers[q.id]}
              placeholder={q.placeholder || "Answer..."}
              required={q.isRequired}
            ></textarea>
          {:else if q.type === "Number"}
            <input
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              type="number"
              bind:value={answers[q.id]}
              placeholder={q.placeholder || "0"}
              required={q.isRequired}
            />
          {:else if q.type === "Date"}
            <input
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              type="date"
              bind:value={answers[q.id]}
              required={q.isRequired}
            />
          {:else if q.type === "Time"}
            <input
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              type="time"
              bind:value={answers[q.id]}
              required={q.isRequired}
            />
          {:else if q.type === "Email"}
            <input
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              type="email"
              bind:value={answers[q.id]}
              placeholder={q.placeholder || "example@domain.com"}
              required={q.isRequired}
            />

          {:else if q.type === "YesNo"}
            <div class="flex gap-4">
              {#each ["Yes", "No"] as opt}
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    bind:group={answers[q.id]}
                    value={opt}
                    required={q.isRequired}
                    class="w-5 h-5 text-slate-600 focus:ring-slate-500"
                  />
                  <span class="text-gray-700">{opt}</span>
                </label>
              {/each}
            </div>
          {:else if q.type === "Radio"}
            <div class="flex flex-col gap-2">
              {#each getOptions(q.options, "Radio") as opt}
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    bind:group={answers[q.id]}
                    value={opt}
                    required={q.isRequired}
                    class="w-5 h-5 text-slate-600 focus:ring-slate-500"
                  />
                  <span class="text-gray-700">{opt}</span>
                </label>
              {/each}
            </div>
          {:else if q.type === "Checkbox"}
            <div class="flex flex-col gap-2">
              {#each getOptions(q.options, "Checkbox") as opt}
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={opt}
                    checked={(answers[q.id] || "")
                      .split(",")
                      .map((s) => s.trim())
                      .includes(opt)}
                    on:change={(e) => {
                      const current = (answers[q.id] || "")
                        .split(",")
                        .filter((s) => s);
                      if (e.target.checked) {
                        answers[q.id] = [...current, opt].join(",");
                      } else {
                        answers[q.id] = current
                          .filter((v) => v !== opt)
                          .join(",");
                      }
                    }}
                    class="w-5 h-5 text-slate-600 rounded focus:ring-slate-500"
                  />
                  <span class="text-gray-700">{opt}</span>
                </label>
              {/each}
            </div>
          {:else if q.type === "Rating"}
            <div class="flex gap-3 flex-wrap">
              {#each getOptions(q.options, "Rating") as opt}
                <label class="relative cursor-pointer">
                  <input
                    class="sr-only"
                    type="radio"
                    name={`q-${q.id}`}
                    bind:group={answers[q.id]}
                    value={opt}
                    required={q.isRequired}
                  />
                  <span
                    class="block py-2.5 px-4 border-2 rounded-lg font-medium transition-all {answers[
                      q.id
                    ] === opt
                      ? 'bg-gradient-to-r from-slate-500 to-slate-700 text-white border-slate-500 shadow-md'
                      : 'border-gray-200 hover:border-slate-300 hover:bg-gray-50'}"
                    >{opt}</span
                  >
                </label>
              {/each}
            </div>
          {:else if q.type === "Dropdown"}
            <select
              class="w-full py-3 px-4 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/15"
              bind:value={answers[q.id]}
              required={q.isRequired}
            >
              <option value="" disabled>Select...</option>
              {#each getOptions(q.options, "Dropdown") as opt}
                <option value={opt}>{opt}</option>
              {/each}
            </select>
          {/if}
        </div>
      {/each}
      <div class="flex justify-end gap-3 mt-2">
        <button
          type="button"
          class="py-3 px-5 border-none rounded-lg font-semibold cursor-pointer bg-white text-slate-500 border-2 border-slate-500 hover:bg-gray-50"
          on:click={handleCancel}>Cancel</button
        >
        <button
          type="submit"
          class="py-3 px-5 border-none rounded-lg font-semibold cursor-pointer bg-gradient-to-r from-slate-500 to-slate-700 text-white hover:shadow-lg transition"
          >Submit</button
        >
      </div>
    </form>
  </div>
{/if}
