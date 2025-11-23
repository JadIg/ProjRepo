<script>
  import { forms, formsLoading } from "../stores/formsStore.js";
  import { currentUser } from "../stores/authStore.js";
  import DeletedFormsModal from "../components/DeletedFormsModal.svelte";

  export let navigate;

  let showTrashModal = false;
</script>

<div class="p-8">
  <div class="bg-white p-8 rounded-xl shadow-sm mb-8">
    <div class="flex justify-between items-start gap-8">
      <div>
        <h2 class="m-0 mb-2 text-3xl font-bold text-gray-800">
          Welcome {#if $currentUser}
            {$currentUser.name}{/if}
        </h2>
        <p class="m-0 text-gray-600">
          Select a form from the sidebar or create a new one.
        </p>
      </div>
      <div class="flex gap-3">
        <button
          class="bg-white text-slate-500 border-2 border-slate-500 py-3 px-4 rounded-lg font-semibold cursor-pointer hover:bg-gray-50 transition"
          on:click={() => (showTrashModal = true)}
        >
          🗑️ Trash
        </button>
        <button
          class="bg-linear-to-r from-slate-500 to-slate-700 text-white border-none py-3 px-4 rounded-lg font-semibold cursor-pointer hover:shadow-lg transition"
          on:click={() => navigate("/forms/new")}>+ Create Form</button
        >
      </div>
    </div>
    {#if $forms.length > 0}
      <div
        class="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 mt-6"
      >
        <div
          class="bg-linear-to-r from-slate-500 to-slate-700 text-white p-4 rounded-lg text-center"
        >
          <div class="text-4xl font-bold mb-1">{$forms.length}</div>
          <div class="text-xs uppercase tracking-wide">Total</div>
        </div>
        <div
          class="bg-linear-to-r from-slate-500 to-slate-700 text-white p-4 rounded-lg text-center"
        >
          <div class="text-4xl font-bold mb-1">
            {$forms.filter((f) => f.isPublished).length}
          </div>
          <div class="text-xs uppercase tracking-wide">Published</div>
        </div>
        <div
          class="bg-linear-to-r from-slate-500 to-slate-700 text-white p-4 rounded-lg text-center"
        >
          <div class="text-4xl font-bold mb-1">
            {$forms.filter((f) => !f.isPublished).length}
          </div>
          <div class="text-xs uppercase tracking-wide">Drafts</div>
        </div>
      </div>
    {/if}
  </div>

  {#if $forms.length > 0}
    <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
      {#each $forms.slice(0, 6) as form}
        <div
          class="bg-white p-5 rounded-lg shadow-sm flex flex-col gap-3 hover:shadow-md transition"
        >
          <div class="flex justify-between items-center gap-3 flex-wrap">
            <h4 class="m-0 text-lg font-semibold text-gray-800">
              {form.title}
            </h4>
            {#if form.isPublished}<span
                class="py-1 px-2 rounded-lg text-[0.6rem] font-semibold bg-green-100 text-green-800"
                >Live</span
              >{:else}<span
                class="py-1 px-2 rounded-lg text-[0.6rem] font-semibold bg-red-100 text-red-800"
                >Draft</span
              >{/if}
          </div>
          <p class="m-0 text-gray-600 text-sm">
            {form.description || "No description"}
          </p>
          <div class="flex gap-2 flex-wrap">
            <button
              class="flex-1 bg-gray-50 border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer hover:bg-gray-100 transition"
              on:click={() => navigate(`/forms/${form.id}`)}>Fill</button
            >
            <button
              class="flex-1 bg-gray-50 border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer hover:bg-gray-100 transition"
              on:click={() => navigate(`/forms/${form.id}/edit`)}>Edit</button
            >
            <button
              class="flex-1 bg-gray-50 border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer hover:bg-gray-100 transition"
              on:click={() => navigate(`/forms/${form.id}/stats`)}>Stats</button
            >
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<DeletedFormsModal
  isOpen={showTrashModal}
  onClose={() => (showTrashModal = false)}
/>
