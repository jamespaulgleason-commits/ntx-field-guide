/* Native-only behavior for the Capacitor build.
 *
 * The guide remains entirely usable as regular HTML. This file adds the small
 * platform conventions that matter when it is installed as an Android/iOS app.
 */
(function () {
  const capacitor = window.Capacitor;
  if (!capacitor || !capacitor.isNativePlatform || !capacitor.isNativePlatform()) return;

  document.documentElement.dataset.platform = "native";
  const plugins = capacitor.Plugins || {};

  function closeVisibleDialog() {
    const overlay = document.querySelector(".feedback-overlay:not([hidden])");
    if (!overlay) return false;
    const close = overlay.querySelector(".feedback-close, [id$='CancelBtn'], [id$='DoneBtn']");
    if (close) close.click();
    else overlay.hidden = true;
    return true;
  }

  plugins.App?.addListener("backButton", ({ canGoBack }) => {
    if (closeVisibleDialog()) return;

    const results = document.getElementById("globalSearchResults");
    if (results && !results.hidden) {
      results.hidden = true;
      return;
    }

    if (canGoBack) {
      window.history.back();
    } else {
      plugins.App.exitApp();
    }
  });

  // A short tactile acknowledgement makes saving a field reference easier to
  // trust without adding visual noise or changing the established web UI.
  document.addEventListener("click", (event) => {
    if (event.target.closest(".favstar")) {
      plugins.Haptics?.impact({ style: "LIGHT" }).catch(() => {});
    }
  });
})();
