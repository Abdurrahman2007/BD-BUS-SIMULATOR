using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;

namespace BDBusSimulator.UI.Core
{
    /// <summary>
    /// Ensures responsive Android (landscape mobile) + Windows PC UI scaling and platform-specific widget visibility.
    /// </summary>
    public class PlatformUIAdapter : MonoBehaviour
    {
        [SerializeField] private CanvasScaler targetScaler;
        [SerializeField] private GameObject[] pcOnlyObjects;
        [SerializeField] private GameObject[] mobileOnlyObjects;

        private void Awake()
        {
            ApplyAdaptation();
        }

        public void Configure(CanvasScaler scaler, GameObject[] pcOnly = null, GameObject[] mobileOnly = null)
        {
            targetScaler = scaler;
            pcOnlyObjects = pcOnly;
            mobileOnlyObjects = mobileOnly;
            ApplyAdaptation();
        }

        public void ApplyAdaptation()
        {
            bool isMobile = PlatformQualityManager.Instance != null
                ? PlatformQualityManager.Instance.IsMobilePlatform
                : Application.isMobilePlatform;

            if (targetScaler != null)
            {
                targetScaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
                targetScaler.referenceResolution = new Vector2(1920f, 1080f);
                targetScaler.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
                targetScaler.matchWidthOrHeight = isMobile ? 0.5f : 0.6f;
            }

            if (pcOnlyObjects != null)
            {
                for (int i = 0; i < pcOnlyObjects.Length; i++)
                {
                    if (pcOnlyObjects[i] != null) pcOnlyObjects[i].SetActive(!isMobile);
                }
            }

            if (mobileOnlyObjects != null)
            {
                for (int i = 0; i < mobileOnlyObjects.Length; i++)
                {
                    if (mobileOnlyObjects[i] != null) mobileOnlyObjects[i].SetActive(isMobile);
                }
            }
        }
    }
}
