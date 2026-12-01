(async () => {
  const status = document.getElementById('status');
  try {
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    if (!tab?.id) throw new Error('No active tab');
    const result = await chrome.tabs.sendMessage(tab.id,{type:'chatmark:open'});
    if (!result?.ok) throw new Error('No response');
    window.close();
  } catch {
    status.textContent = 'If you are already on ChatGPT, refresh this tab and try again. Otherwise, open ChatGPT below.';
    document.getElementById('open').hidden = false;
  }
})();
