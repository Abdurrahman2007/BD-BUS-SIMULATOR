using System.Collections;
using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;

namespace BDBusSimulator.UI.Splash
{
    public class SplashScreenController : MonoBehaviour
    {
        [SerializeField] private CanvasGroup logoGroup;
        [SerializeField] private Text statusText;
        [SerializeField] private float splashDuration = 2.0f;

        public void BindUI(CanvasGroup group, Text status)
        {
            logoGroup = group;
            statusText = status;
        }

        private IEnumerator Start()
        {
            if (logoGroup != null) logoGroup.alpha = 0f;
            if (statusText != null) statusText.text = "Initializing Bangladesh Simulation Engine...";

            float t = 0f;
            while (t < 0.7f)
            {
                t += Time.unscaledDeltaTime;
                if (logoGroup != null) logoGroup.alpha = Mathf.Clamp01(t / 0.7f);
                yield return null;
            }

            yield return new WaitForSecondsRealtime(Mathf.Max(0.4f, splashDuration - 1.1f));

            if (statusText != null) statusText.text = "Loading Garage & Assets...";
            if (SceneLoader.Instance != null)
            {
                SceneLoader.Instance.LoadScene(GameConstants.SceneMainMenu, "Entering BD BUS SIMULATOR Garage...");
            }
        }
    }
}
