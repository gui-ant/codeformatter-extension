browser.action.onClicked.addListener(async ({ id }) => {
  try {
    await browser.scripting.executeScript({ target: { tabId: id }, files: ["picker.js"] });
    await browser.action.setBadgeText({ tabId: id, text: "" });
  } catch {
    await browser.action.setBadgeText({ tabId: id, text: "!" });
    await browser.action.setTitle({ tabId: id, title: "O seletor está indisponível nesta página" });
  }
});
