<script>
  import FormBuilder from '../lib/FormBuilder.svelte';
  import { currentUser } from '../stores/authStore.js';
  import { forms, loadForms } from '../stores/formsStore.js';
  import { createForm, updateForm, getForm } from '../services/apiClient.js';
  import { formsMessage } from '../stores/formsStore.js';

  export let params = {};
  let editMode = false;
  let formId = null;

  $: editMode = !!params.id && window.location.hash.includes('/edit');
  $: formId = params.id || null;

  function handleCreated(e) {
    loadForms();
    formsMessage.set({ type: 'success', text: `Form "${e.detail.title}" created.` });
    window.location.hash = '#/';
  }
  function handleUpdated(e) {
    loadForms();
    formsMessage.set({ type: 'success', text: `Form "${e.detail.title}" updated.` });
    window.location.hash = '#/';
  }
  function handleCancel() {
    window.location.hash = '#/';
  }
</script>

<div class="p-4 pb-8">
  <FormBuilder 
    apiUrl="http://localhost:5000" 
    tenantId={$currentUser?.tenantId} 
    editMode={editMode} 
    formId={formId}
    on:formCreated={handleCreated}
    on:formUpdated={handleUpdated}
    on:cancel={handleCancel}
  />
</div>
