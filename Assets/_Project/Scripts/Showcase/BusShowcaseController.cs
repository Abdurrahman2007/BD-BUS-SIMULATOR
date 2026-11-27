using UnityEngine;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.Showcase
{
    /// <summary>
    /// Controls the 3D animated bus turntable and smooth camera framing for Main Menu, Garage, and Shop.
    /// Supports touch drag and mouse drag rotation in Garage/Customization views.
    /// </summary>
    public class BusShowcaseController : MonoBehaviour
    {
        public static BusShowcaseController Instance { get; private set; }

        [Header("Stage References")]
        [SerializeField] private Transform turntableRoot;
        [SerializeField] private Camera showcaseCamera;

        [Header("Camera Presets")]
        [SerializeField] private Vector3 mainMenuCamPos = new Vector3(4.8f, 2.3f, 6.2f);
        [SerializeField] private Vector3 garageCamPos = new Vector3(5.6f, 2.5f, 5.8f);
        [SerializeField] private Vector3 customCamPos = new Vector3(4.2f, 2.1f, 4.9f);
        [SerializeField] private Vector3 lookTarget = new Vector3(-0.6f, 1.35f, 0f);

        [Header("Motion")]
        [SerializeField] private float autoRotateSpeed = 8f;
        [SerializeField] private float camLerpSpeed = 4.5f;

        private ProceduralBusPreview activePreview;
        private GameObject activeCustomPrefab;
        private Vector3 targetCamPos;
        private bool allowManualOrbit;

        private void Awake()
        {
            Instance = this;
            targetCamPos = mainMenuCamPos;
        }

        private void Start()
        {
            if (GameStateManager.Instance != null)
            {
                ShowBus(GameStateManager.Instance.GetActiveBus());
            }
        }

        public void ConfigureReferences(Transform turntable, Camera cam)
        {
            turntableRoot = turntable;
            showcaseCamera = cam;
        }

        public void SetCameraPreset(MenuPanelId panelId)
        {
            switch (panelId)
            {
                case MenuPanelId.Garage:
                case MenuPanelId.BusShop:
                    targetCamPos = garageCamPos;
                    allowManualOrbit = true;
                    break;
                case MenuPanelId.BusCustomization:
                    targetCamPos = customCamPos;
                    allowManualOrbit = true;
                    break;
                default:
                    targetCamPos = mainMenuCamPos;
                    allowManualOrbit = false;
                    break;
            }
        }

        public void ShowBus(BusDataSO busData)
        {
            if (turntableRoot == null || busData == null) return;

            if (activeCustomPrefab != null)
            {
                Destroy(activeCustomPrefab);
                activeCustomPrefab = null;
            }

            Color bodyColor = busData.defaultBodyColor;
            Color accentColor = busData.defaultAccentColor;
            bool ledEnabled = true;

            if (SaveManager.Instance != null && SaveManager.Instance.Data != null)
            {
                var rec = SaveManager.Instance.Data.GetOrCreateCustomization(busData.busId, bodyColor, accentColor);
                ColorUtility.TryParseHtmlString(rec.bodyColorHex, out bodyColor);
                ColorUtility.TryParseHtmlString(rec.accentColorHex, out accentColor);
                ledEnabled = rec.ledNameplateEnabled;
            }

            if (busData.busPrefab != null)
            {
                if (activePreview != null) activePreview.gameObject.SetActive(false);
                activeCustomPrefab = Instantiate(busData.busPrefab, turntableRoot);
                activeCustomPrefab.transform.localPosition = Vector3.zero;
                activeCustomPrefab.transform.localRotation = Quaternion.identity;
            }
            else
            {
                if (activePreview == null)
                {
                    var go = new GameObject("ProceduralBusPreview");
                    go.transform.SetParent(turntableRoot, false);
                    activePreview = go.AddComponent<ProceduralBusPreview>();
                }
                activePreview.gameObject.SetActive(true);
                activePreview.BuildVisual(busData, bodyColor, accentColor, ledEnabled);
            }
        }

        public void RefreshActiveBusAppearance(BusDataSO busData)
        {
            if (busData == null || activePreview == null || SaveManager.Instance == null) return;
            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(busData.busId, busData.defaultBodyColor, busData.defaultAccentColor);
            Color bodyColor = busData.defaultBodyColor;
            Color accentColor = busData.defaultAccentColor;
            ColorUtility.TryParseHtmlString(rec.bodyColorHex, out bodyColor);
            ColorUtility.TryParseHtmlString(rec.accentColorHex, out accentColor);
            activePreview.ApplyColors(bodyColor, accentColor, rec.ledNameplateEnabled);
        }

        private void Update()
        {
            if (turntableRoot != null)
            {
                if (allowManualOrbit && Input.GetMouseButton(0))
                {
                    float dx = Input.GetAxis("Mouse X");
                    turntableRoot.Rotate(Vector3.up, -dx * 160f * Time.deltaTime, Space.World);
                }
                else
                {
                    turntableRoot.Rotate(Vector3.up, autoRotateSpeed * Time.deltaTime, Space.World);
                }
            }

            if (showcaseCamera != null)
            {
                showcaseCamera.transform.position = Vector3.Lerp(showcaseCamera.transform.position, targetCamPos, Time.deltaTime * camLerpSpeed);
                Quaternion desiredRot = Quaternion.LookRotation(lookTarget - showcaseCamera.transform.position, Vector3.up);
                showcaseCamera.transform.rotation = Quaternion.Slerp(showcaseCamera.transform.rotation, desiredRot, Time.deltaTime * camLerpSpeed);
            }
        }
    }
}
