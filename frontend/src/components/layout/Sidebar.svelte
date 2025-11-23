<script>
  import { forms, formsLoading, removeForm } from "../../stores/formsStore.js";
  import { currentUser } from "../../stores/authStore.js";

  export let navigate;

  function createNew() {
    navigate("/forms/new");
  }
  function fillForm(id) {
    navigate(`/forms/${id}`);
  }
  function editForm(id) {
    navigate(`/forms/${id}/edit`);
  }
  function stats(id) {
    navigate(`/forms/${id}/stats`);
  }
</script>

<aside
  class="w-72 bg-white border-r border-gray-200 flex flex-col"
  class:opacity-50={!$currentUser}
>
  {#if !$currentUser}
    <div class="p-6 text-center text-gray-500 text-sm">
      Sign in to manage forms
    </div>
  {:else}
    <div class="flex justify-between items-center px-4 py-3 pb-2">
      <h3 class="m-0 text-base font-semibold text-gray-800">📋 Your Forms</h3>
      <button
        class="bg-gradient-to-r from-primary-500 to-primary-700 text-white border-none py-1.5 px-3 rounded-md text-xs font-medium cursor-pointer hover:shadow-md transition"
        on:click={createNew}>+ New</button
      >
    </div>
    {#if $formsLoading && $forms.length === 0}
      <div class="p-6 text-center text-gray-500 text-sm">Loading...</div>
    {:else if $forms.length === 0}
      <div class="p-6 text-center text-gray-500 text-sm">No forms yet</div>
    {:else}
      <ul class="list-none m-0 p-0">
        {#each $forms as form}
          <li
            class="flex items-center gap-2 px-3 py-2 border-b border-gray-50 hover:bg-gray-50 transition"
          >
            <button
              class="flex-1 bg-transparent border-none flex items-center gap-2 text-sm font-medium cursor-pointer text-gray-800 py-1 px-1.5 rounded-md text-left hover:bg-gray-100 transition"
              on:click={() => fillForm(form.id)}
            >
              <span class="text-lg">📄</span>{form.title}
              {#if form.isPublished}<span
                  class="ml-auto py-0.5 px-2 rounded-full text-[0.6rem] font-semibold bg-green-100 text-green-800"
                  >Live</span
                >{:else}<span
                  class="ml-auto py-0.5 px-2 rounded-full text-[0.6rem] font-semibold bg-red-100 text-red-800"
                  >Draft</span
                >{/if}
            </button>
            <div class="flex gap-1.5">
              <button
                title="Edit"
                class="bg-gray-50 border border-gray-200 py-1 px-2 rounded-md cursor-pointer text-xs hover:bg-gray-100 transition"
                on:click={() => editForm(form.id)}>✏️</button
              >
              <button
                title="Stats"
                class="bg-gray-50 border border-gray-200 py-1 px-2 rounded-md cursor-pointer text-xs hover:bg-gray-100 transition"
                on:click={() => stats(form.id)}>📊</button
              >
              <button
                title="Delete"
                class="bg-gray-50 border border-gray-200 py-1 px-2 rounded-md cursor-pointer text-xs hover:bg-gray-100 transition"
                on:click={() => removeForm(form.id, form.title)}>🗑️</button
              >
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</aside>
