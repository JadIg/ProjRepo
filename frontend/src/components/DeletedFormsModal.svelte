<script>
    import { onMount } from "svelte";
    import {
        getDeletedForms,
        restoreForm,
        permanentlyDeleteForm,
    } from "../services/apiClient.js";
    import { currentUser } from "../stores/authStore.js";
    import { loadForms } from "../stores/formsStore.js";

    export let isOpen = false;
    export let onClose;

    let deletedForms = [];
    let loading = true;
    let message = { type: "", text: "" };

    async function loadDeletedForms() {
        if (!$currentUser?.tenantId) return;
        loading = true;
        message = { type: "", text: "" };
        try {
            deletedForms = await getDeletedForms($currentUser.tenantId);
        } catch (e) {
            message = {
                type: "error",
                text: e.message || "Failed to load deleted forms",
            };
        } finally {
            loading = false;
        }
    }

    async function handleRestore(formId, formTitle) {
        try {
            await restoreForm(formId);
            message = {
                type: "success",
                text: `"${formTitle}" restored successfully!`,
            };
            await loadDeletedForms();
            await loadForms(); // Refresh main forms list
        } catch (e) {
            message = {
                type: "error",
                text: e.message || "Failed to restore form",
            };
        }
    }

    async function handlePermanentDelete(formId, formTitle) {
        if (
            !confirm(
                `⚠️ PERMANENTLY DELETE "${formTitle}"?\n\nThis action CANNOT be undone. All submissions and data will be lost forever.`,
            )
        ) {
            return;
        }
        try {
            await permanentlyDeleteForm(formId);
            message = {
                type: "success",
                text: `"${formTitle}" permanently deleted`,
            };
            await loadDeletedForms();
        } catch (e) {
            message = {
                type: "error",
                text: e.message || "Failed to delete form",
            };
        }
    }

    function handleBackdropClick(e) {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }

    $: if (isOpen) {
        loadDeletedForms();
    }
</script>

{#if isOpen}
    <div class="modal-backdrop" on:click={handleBackdropClick}>
        <div class="modal-content">
            <div class="modal-header">
                <div>
                    <h2 class="modal-title">🗑️ Trash</h2>
                    <p class="modal-subtitle">
                        Deleted forms are kept for 90 days
                    </p>
                </div>
                <button class="close-button" on:click={onClose}>✕</button>
            </div>

            {#if message.text}
                <div class="message {message.type}">
                    {message.text}
                </div>
            {/if}

            <div class="modal-body">
                {#if loading}
                    <div class="loading">Loading deleted forms...</div>
                {:else if deletedForms.length === 0}
                    <div class="empty-state">
                        <span class="empty-icon">🗑️</span>
                        <p class="empty-text">Trash is empty</p>
                        <p class="empty-subtext">
                            Deleted forms will appear here
                        </p>
                    </div>
                {:else}
                    <div class="forms-list">
                        {#each deletedForms as form}
                            <div class="form-item">
                                <div class="form-info">
                                    <h3 class="form-title">{form.title}</h3>
                                    <p class="form-description">
                                        {form.description || "No description"}
                                    </p>
                                    <p class="form-meta">
                                        Deleted {form.deletedAt
                                            ? new Date(
                                                  form.deletedAt,
                                              ).toLocaleDateString()
                                            : "recently"}
                                    </p>
                                </div>
                                <div class="form-actions">
                                    <button
                                        class="restore-button"
                                        on:click={() =>
                                            handleRestore(form.id, form.title)}
                                    >
                                        ↻ Restore
                                    </button>
                                    <button
                                        class="delete-button"
                                        on:click={() =>
                                            handlePermanentDelete(
                                                form.id,
                                                form.title,
                                            )}
                                    >
                                        🗑️ Delete Forever
                                    </button>
                                </div>
                            </div>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 1rem;
    }

    .modal-content {
        background: white;
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        max-width: 700px;
        width: 100%;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        animation: slideUp 0.3s ease-out;
    }

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding: 1.5rem 2rem;
        border-bottom: 1px solid #e5e7eb;
    }

    .modal-title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
    }

    .modal-subtitle {
        margin: 0.25rem 0 0 0;
        font-size: 0.875rem;
        color: #6b7280;
    }

    .close-button {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: #9ca3af;
        cursor: pointer;
        padding: 0.25rem;
        line-height: 1;
        transition: color 0.2s;
    }

    .close-button:hover {
        color: #374151;
    }

    .message {
        margin: 1rem 2rem 0;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        font-weight: 500;
    }

    .message.success {
        background: #d1fae5;
        color: #065f46;
        border-left: 4px solid #10b981;
    }

    .message.error {
        background: #fee2e2;
        color: #991b1b;
        border-left: 4px solid #ef4444;
    }

    .modal-body {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem 2rem;
    }

    .loading {
        text-align: center;
        padding: 3rem 1rem;
        color: #6b7280;
    }

    .empty-state {
        text-align: center;
        padding: 3rem 1rem;
    }

    .empty-icon {
        font-size: 4rem;
        display: block;
        margin-bottom: 1rem;
        opacity: 0.5;
    }

    .empty-text {
        margin: 0;
        font-size: 1.125rem;
        font-weight: 600;
        color: #374151;
    }

    .empty-subtext {
        margin: 0.5rem 0 0 0;
        font-size: 0.875rem;
        color: #9ca3af;
    }

    .forms-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .form-item {
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 1.25rem;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        transition: all 0.2s;
    }

    .form-item:hover {
        background: #f3f4f6;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .form-info {
        flex: 1;
        min-width: 0;
    }

    .form-title {
        margin: 0 0 0.25rem 0;
        font-size: 1rem;
        font-weight: 600;
        color: #1f2937;
    }

    .form-description {
        margin: 0 0 0.5rem 0;
        font-size: 0.875rem;
        color: #6b7280;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .form-meta {
        margin: 0;
        font-size: 0.75rem;
        color: #9ca3af;
    }

    .form-actions {
        display: flex;
        gap: 0.5rem;
        flex-shrink: 0;
    }

    .restore-button,
    .delete-button {
        padding: 0.5rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
        white-space: nowrap;
    }

    .restore-button {
        background: linear-gradient(to right, #64748b, #475569);
        color: white;
    }

    .restore-button:hover {
        box-shadow: 0 4px 12px rgba(100, 116, 139, 0.3);
        transform: translateY(-1px);
    }

    .delete-button {
        background: white;
        color: #dc2626;
        border: 2px solid #dc2626;
    }

    .delete-button:hover {
        background: #dc2626;
        color: white;
    }
</style>
