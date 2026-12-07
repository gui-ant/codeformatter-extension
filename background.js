const extension = globalThis.browser ?? globalThis.chrome;

extension.action.onClicked.addListener(async ({ id }) => {
  try {
    await extension.scripting.executeScript({ target: { tabId: id }, files: ["dist/picker.js"] });
    await extension.action.setBadgeText({ tabId: id, text: "" });
  } catch {
    await extension.action.setBadgeText({ tabId: id, text: "!" });
    await extension.action.setTitle({ tabId: id, title: "The picker is unavailable on this page" });
  }
});
