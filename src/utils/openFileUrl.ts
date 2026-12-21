import { showToast } from "./toast";

type ChromeTabs = {
  create: (properties: { url: string; active?: boolean }) => Promise<unknown>;
  update: (properties: { url: string }) => Promise<unknown>;
};

// Chrome blocks normal links from an extension page to file:// URLs, but the tabs API may open
// them when "Allow access to file URLs" is on for the extension.
function getChromeTabs(): ChromeTabs | undefined {
  return (window as Window & { chrome?: { tabs?: ChromeTabs } }).chrome?.tabs;
}

export function isFileUrl(url: string): boolean {
  return /^file:/i.test(url);
}

export function canOpenFileUrls(): boolean {
  return Boolean(getChromeTabs());
}

export function openFileUrl(url: string, inNewTab: boolean) {
  const tabs = getChromeTabs();

  if (!tabs) {
    return;
  }

  const opening = inNewTab ? tabs.create({ url, active: false }) : tabs.update({ url });

  opening.catch(() => {
    showToast(
      'Chrome blocked the local file. Turn on "Allow access to file URLs" for realNewTab in chrome://extensions.',
      "error",
    );
  });
}
