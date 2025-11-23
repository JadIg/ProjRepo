<script>
  import { statsData, formsMessage, openStats } from "../stores/formsStore.js";
  import { get } from "svelte/store";
  export let params = {};
  let currentStatsId = null;

  $: if (params.id && params.id !== currentStatsId) {
    currentStatsId = params.id;
    openStats(params.id);
  }

  function getMaxCount(analytics) {
    if (!analytics || analytics.length === 0) return 0;
    return Math.max(...analytics.map((a) => a.count));
  }
</script>

{#if !$statsData}
  <div class="p-8 text-center text-gray-600">Loading stats...</div>
{:else}
  <div class="p-8 max-w-4xl mx-auto">
    <div class="flex justify-between items-start gap-4 mb-8">
      <div>
        <h2 class="m-0 text-3xl font-bold text-gray-800">📊 Analytics</h2>
        <p class="mt-1.5 mb-0 text-gray-600 text-base italic">
          {$statsData.formTitle}
        </p>
      </div>
      <a
        href="#/"
        class="no-underline bg-white text-slate-500 border-2 border-slate-500 py-2 px-3.5 rounded-lg text-sm font-semibold hover:bg-gray-50"
        >Back</a
      >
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

    <div class="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4 mb-8">
      <div
        class="p-5 rounded-xl text-white flex flex-col items-center bg-gradient-to-r from-slate-500 to-slate-700"
      >
        <div class="text-4xl font-bold">{$statsData.totalSubmissions}</div>
        <div class="text-xs tracking-wide uppercase">Responses</div>
      </div>
      <div
        class="p-5 rounded-xl text-white flex flex-col items-center bg-gradient-to-r from-teal-400 to-blue-600"
      >
        <div class="text-4xl font-bold">
          {$statsData.analytics?.length || 0}
        </div>
        <div class="text-xs tracking-wide uppercase">Unique Answers</div>
      </div>
    </div>

    <div>
      <h3 class="m-0 mb-4 text-xl font-semibold text-gray-800">
        Response Distribution
      </h3>
      {#if !$statsData.analytics || $statsData.analytics.length === 0}
        <div
          class="bg-gray-50 py-10 px-8 rounded-xl text-center border-2 border-dashed border-gray-300"
        >
          <span class="text-5xl block mb-2">📊</span>
          <p class="m-0 text-gray-600">No responses yet.</p>
        </div>
      {:else}
        <div class="flex flex-col gap-3.5">
          {#each $statsData.analytics as item}
            {@const max = getMaxCount($statsData.analytics)}
            {@const pct = max > 0 ? (item.count / max) * 100 : 0}
            <div class="bg-white py-3 px-3.5 rounded-lg shadow-sm">
              <div
                class="flex items-center gap-2.5 text-xs font-semibold mb-1.5 text-gray-700"
              >
                <span
                  class="bg-slate-500 text-white py-1 px-2 rounded-md text-[0.6rem]"
                  >Q{item.questionId}</span
                ><span class="text-xs">{item.answer}</span>
              </div>
              <div class="bg-gray-100 rounded-md overflow-hidden">
                <div
                  class="bg-gradient-to-r from-slate-500 to-slate-700 text-white py-1.5 px-2 rounded-md text-[0.65rem] flex justify-end"
                  style="width:{Math.max(pct, 5)}%"
                >
                  <span class="font-semibold">{item.count}</span>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}
