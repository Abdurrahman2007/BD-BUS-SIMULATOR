using UnityEngine;
using BDBusSimulator.Data;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.Core
{
    public class GameStateManager : MonoBehaviour
    {
        public static GameStateManager Instance { get; private set; }

        [Header("Catalog")]
        [SerializeField] private GameCatalogSO catalog;

        public GameCatalogSO Catalog => catalog;

        // Active Play-Flow Session Selection
        public GameModeType SelectedGameMode { get; set; } = GameModeType.Career;
        public MapDataSO SelectedMap { get; set; }
        public RouteDataSO SelectedRoute { get; set; }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            LoadCatalogIfMissing();
        }

        private void Start()
        {
            InitializeDefaultSelections();
        }

        private void LoadCatalogIfMissing()
        {
            if (catalog == null)
            {
                catalog = Resources.Load<GameCatalogSO>(GameConstants.CatalogResourcePath);
            }
            if (catalog == null)
            {
                Debug.LogWarning("[GameStateManager] GameCatalogSO not found in Resources/GameCatalog. Run 'BD Bus Simulator -> Build Stage 1 Dashboard Scenes'.");
            }
        }

        public void SetCatalog(GameCatalogSO cat)
        {
            catalog = cat;
            InitializeDefaultSelections();
        }

        private void InitializeDefaultSelections()
        {
            if (catalog == null) return;
            if (SelectedMap == null && catalog.maps.Count > 0)
            {
                SelectedMap = catalog.maps[0];
            }
            if (SelectedRoute == null && SelectedMap != null)
            {
                var routes = catalog.GetRoutesForMap(SelectedMap.mapId);
                if (routes.Count > 0) SelectedRoute = routes[0];
            }
        }

        public BusDataSO GetActiveBus()
        {
            if (catalog == null) return null;
            string id = SaveManager.Instance != null ? SaveManager.Instance.Data.selectedBusId : null;
            return catalog.GetBusById(id);
        }

        public void LaunchSelectedMission()
        {
            string targetScene = SelectedMap != null && !string.IsNullOrEmpty(SelectedMap.gameplaySceneName)
                ? SelectedMap.gameplaySceneName
                : GameConstants.SceneGameplayStub;

            string label = SelectedRoute != null
                ? $"Preparing {SelectedRoute.routeName}..."
                : "Loading 3D Bus Gameplay...";

            if (SceneLoader.Instance != null)
            {
                SceneLoader.Instance.LoadScene(targetScene, label);
            }
        }

        public void ReturnToMainMenu()
        {
            if (SceneLoader.Instance != null)
            {
                SceneLoader.Instance.LoadScene(GameConstants.SceneMainMenu, "Returning to Garage...");
            }
        }
    }
}
