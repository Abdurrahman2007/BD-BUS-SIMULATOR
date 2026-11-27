#if UNITY_EDITOR
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.GameplayStub;
using BDBusSimulator.Showcase;
using BDBusSimulator.UI.Core;
using BDBusSimulator.UI.Gameplay;
using BDBusSimulator.UI.Garage;
using BDBusSimulator.UI.Loading;
using BDBusSimulator.UI.MainMenu;
using BDBusSimulator.UI.PlayFlow;
using BDBusSimulator.UI.Profile;
using BDBusSimulator.UI.Settings;
using BDBusSimulator.UI.Splash;

namespace BDBusSimulator.EditorTools
{
    /// <summary>
    /// One-click Stage 1 Dashboard Engine builder for BD BUS SIMULATOR.
    /// Generates all ScriptableObject catalogs (Buses, Bangladesh Maps, Routes) and builds
    /// 00_Splash, 01_MainMenu (3D URP Bus Showcase + 10 wired panels), and 02_GameplayStub.
    /// </summary>
    public static class BDBusDashboardBuilder
    {
        private static readonly Color BgDark = new Color(0.06f, 0.08f, 0.12f, 0.90f);
        private static readonly Color CardDark = new Color(0.10f, 0.14f, 0.20f, 0.94f);
        private static readonly Color AccentEmerald = new Color(0.06f, 0.52f, 0.36f, 1f);
        private static readonly Color AccentGold = new Color(0.92f, 0.68f, 0.12f, 1f);
        private static readonly Color AccentCrimson = new Color(0.75f, 0.18f, 0.20f, 1f);
        private static readonly Color BtnNeutral = new Color(0.17f, 0.22f, 0.30f, 1f);
        private static readonly Color TextPrimary = new Color(0.96f, 0.97f, 0.99f, 1f);
        private static readonly Color TextMuted = new Color(0.74f, 0.80f, 0.88f, 1f);

        private static Font uiFont;

        [MenuItem("BD Bus Simulator/Build Stage 1 Dashboard Scenes")]
        public static void BuildAllStage1()
        {
            uiFont = ResolveBuiltinFont();
            EnsureFolder("Assets/_Project/Data/Buses");
            EnsureFolder("Assets/_Project/Data/Maps");
            EnsureFolder("Assets/_Project/Data/Routes");
            EnsureFolder("Assets/_Project/Scenes");
            EnsureFolder("Assets/Resources");

            GameCatalogSO catalog = BuildCatalogAssets();
            string splashPath = BuildSplashScene();
            string menuPath = BuildMainMenuScene(catalog);
            string gameplayPath = BuildGameplayStubScene();

            EditorBuildSettings.scenes = new[]
            {
                new EditorBuildSettingsScene(splashPath, true),
                new EditorBuildSettingsScene(menuPath, true),
                new EditorBuildSettingsScene(gameplayPath, true)
            };

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            EditorSceneManager.OpenScene(splashPath, OpenSceneMode.Single);

            EditorUtility.DisplayDialog(
                "BD BUS SIMULATOR — Stage 1 Ready",
                "Dashboard Engine scenes and Bangladesh data catalog built successfully!\n\n" +
                "Scenes added to Build Settings:\n" +
                "1. 00_Splash\n2. 01_MainMenu (3D Showcase + All Panels)\n3. 02_GameplayStub (Pause Menu Ready)\n\n" +
                "Press PLAY now to test the full Dashboard Engine.",
                "Awesome"
            );
        }

        private static Font ResolveBuiltinFont()
        {
            Font f = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (f == null) f = Resources.GetBuiltinResource<Font>("Arial.ttf");
            return f;
        }

        private static void EnsureFolder(string assetPath)
        {
            if (!Directory.Exists(assetPath))
            {
                Directory.CreateDirectory(assetPath);
            }
        }

        private static GameCatalogSO BuildCatalogAssets()
        {
            var catalog = LoadOrCreateAsset<GameCatalogSO>("Assets/Resources/GameCatalog.asset");
            catalog.buses.Clear();
            catalog.maps.Clear();
            catalog.routes.Clear();

            // 5 Modular Bangladesh Buses (Local, Intercity AC, Double-Decker, Non-AC Highway, Luxury AC)
            catalog.buses.Add(CreateBus("bus_dhaka_local", "Dhaka Metro Local", "Bengal Transit", BusCategory.LocalBus, false, false, 0, true, 90f, 210f, 260f, 48, 7.4f, 7.2f, new Color(0.08f, 0.52f, 0.36f), new Color(0.95f, 0.72f, 0.14f), "Reliable city commuter bus built for tight Dhaka traffic and frequent terminal stops."));
            catalog.buses.Add(CreateBus("bus_sylhet_nonac", "Sylhet Hill Runner", "Surma Coachworks", BusCategory.NonACBus, false, false, 28000, false, 108f, 270f, 320f, 44, 7.9f, 8.0f, new Color(0.76f, 0.18f, 0.20f), new Color(0.96f, 0.96f, 0.96f), "High-torque Non-AC regional coach tuned for Sylhet tea-garden slopes and monsoon roads."));
            catalog.buses.Add(CreateBus("bus_padma_ac", "Padma Express AC", "BD Coachworks", BusCategory.IntercityCoach, true, false, 35000, false, 128f, 360f, 400f, 40, 8.6f, 8.7f, new Color(0.07f, 0.56f, 0.79f), new Color(0.95f, 0.75f, 0.16f), "Modern intercity AC coach engineered for the Dhaka-Mawa Expressway and Padma Bridge."));
            catalog.buses.Add(CreateBus("bus_brtc_double", "Heritage Double-Decker", "Dhaka Urban Works", BusCategory.DoubleDecker, false, true, 48000, false, 88f, 310f, 350f, 76, 6.8f, 7.8f, new Color(0.78f, 0.14f, 0.16f), new Color(0.96f, 0.80f, 0.18f), "High-capacity two-level city icon carrying 76 passengers across major urban corridors."));
            catalog.buses.Add(CreateBus("bus_coxs_luxury", "Coastal Royal Sleeper AC", "Apex Bangla Motors", BusCategory.ACBus, true, false, 85000, false, 140f, 430f, 480f, 36, 9.2f, 9.3f, new Color(0.14f, 0.20f, 0.30f), new Color(0.94f, 0.70f, 0.15f), "Flagship long-haul luxury AC coach with top-tier suspension for Dhaka to Cox's Bazar."));

            // 9 Bangladesh Maps
            catalog.maps.Add(CreateMap("map_dhaka", "Dhaka", "Capital Metro & Flyovers", "Busy urban avenues, Sayedabad & Gabtoli terminals, and elevated expressways.", WeatherPreset.ClearSunny, 5, 3));
            catalog.maps.Add(CreateMap("map_chittagong", "Chittagong", "Port City & Coastal Hills", "Industrial port corridors, Karnaphuli approaches, and winding coastal hills.", WeatherPreset.MonsoonRain, 4, 4));
            catalog.maps.Add(CreateMap("map_sylhet", "Sylhet", "Tea Gardens & Rolling Hills", "Lush green valleys, misty mornings, and scenic rain-soaked hill curves.", WeatherPreset.FoggyMorning, 3, 4));
            catalog.maps.Add(CreateMap("map_coxs_bazar", "Cox's Bazar", "Marine Drive & Coastline", "Long sunlit coastal highway beside the Bay of Bengal and beach terminals.", WeatherPreset.ClearSunny, 3, 2));
            catalog.maps.Add(CreateMap("map_rajshahi", "Rajshahi", "Padma Riverbank & Mango Belt", "Wide clean avenues, riverfront roads, and northern highway stretches.", WeatherPreset.ClearSunny, 2, 2));
            catalog.maps.Add(CreateMap("map_khulna", "Khulna", "Southwest River Delta", "Bridge crossings, delta highways, and busy regional bus stands.", WeatherPreset.MonsoonRain, 3, 3));
            catalog.maps.Add(CreateMap("map_rural_bd", "Rural Bangladesh", "Paddy Fields & Village Roads", "Narrow village embankments, lush green rice fields, markets, and local crossings.", WeatherPreset.ClearSunny, 2, 4));
            catalog.maps.Add(CreateMap("map_highways", "National Highways (N1/N2)", "Intercity Express Corridors", "High-speed multi-lane national highways with toll plazas and night coach traffic.", WeatherPreset.NightHighway, 4, 3));
            catalog.maps.Add(CreateMap("map_padma_bridge", "Padma Bridge", "Expressway & Iconic Mega-Bridge", "Dhaka-Mawa Expressway leading across the 6.15 km Padma Multipurpose Bridge.", WeatherPreset.ClearSunny, 3, 3));

            // Routes for all 9 Maps
            catalog.routes.Add(CreateRoute("route_dhaka_city", "map_dhaka", "Gabtoli -> Farmgate -> Motijheel", "Gabtoli Terminal", "Motijheel Stand", 16.5f, 12, 6500, 120, 6, "Watch for dense city intersections and stop accurately inside marked bus bays."));
            catalog.routes.Add(CreateRoute("route_ctg_port", "map_chittagong", "AK Khan -> Agrabad -> Patenga", "AK Khan Gate", "Patenga Sea Beach", 24.0f, 15, 9200, 175, 5, "Heavy coastal rain reduces tire grip near port ramps. Keep wipers active."));
            catalog.routes.Add(CreateRoute("route_sylhet_tea", "map_sylhet", "Kodomtoli -> Malnicherra -> Jaflong Rd", "Kodomtoli Terminal", "Jaflong Outpost", 42.0f, 22, 13500, 240, 4, "Morning fog across tea estates; use low beams and engine braking on descents."));
            catalog.routes.Add(CreateRoute("route_coxs_marine", "map_coxs_bazar", "Kolatoli -> Inani -> Teknaf Highway", "Kolatoli Bus Stand", "Inani Beach Plaza", 34.5f, 18, 11800, 210, 4, "Smooth coastal cruising along Marine Drive with scenic sea-breeze curves."));
            catalog.routes.Add(CreateRoute("route_rajshahi_padma", "map_rajshahi", "Shiroil -> Zero Point -> Natore Rd", "Shiroil Bus Terminal", "Natore Highway Gate", 29.0f, 16, 9800, 180, 4, "Wide boulevards and steady regional traffic along the northern corridor."));
            catalog.routes.Add(CreateRoute("route_khulna_rupsha", "map_khulna", "Sonadanga -> Rupsha Bridge -> Bagerhat", "Sonadanga Terminal", "Bagerhat Stand", 36.0f, 20, 11200, 200, 5, "Cross Rupsha Bridge carefully in monsoon rain and maintain steady schedule."));
            catalog.routes.Add(CreateRoute("route_rural_village", "map_rural_bd", "Upazila Bazar -> Paddy Embankment -> Ferry Ghat", "Upazila Stand", "River Ferry Ghat", 18.0f, 14, 8400, 165, 5, "Narrow village road flanked by green paddy fields; give space to pedestrians and cyclists."));
            catalog.routes.Add(CreateRoute("route_n1_express", "map_highways", "Dhaka (Kanchpur) -> Cumilla -> Feni (N1)", "Kanchpur Bridge", "Feni Highway Plaza", 82.0f, 30, 22000, 380, 3, "Long-distance night intercity coach run. Manage fuel and highway overtaking safely."));
            catalog.routes.Add(CreateRoute("route_padma_bridge", "map_padma_bridge", "Sayedabad -> Mawa Toll -> Padma Bridge -> Jajira", "Sayedabad Terminal", "Jajira South Plaza", 48.5f, 19, 15500, 275, 4, "High-speed expressway approach, toll plaza stop, and full crossing over Padma Bridge."));

            EditorUtility.SetDirty(catalog);
            return catalog;
        }

        private static BusDataSO CreateBus(string id, string name, string mfg, BusCategory cat, bool ac, bool dd, int price, bool unlocked,
            float speed, float hp, float fuel, int seats, float handling, float braking, Color body, Color accent, string desc)
        {
            var asset = LoadOrCreateAsset<BusDataSO>($"Assets/_Project/Data/Buses/{id}.asset");
            asset.busId = id;
            asset.displayName = name;
            asset.manufacturer = mfg;
            asset.category = cat;
            asset.hasAC = ac;
            asset.isDoubleDecker = dd;
            asset.priceBDT = price;
            asset.unlockedByDefault = unlocked;
            asset.topSpeedKmh = speed;
            asset.horsepower = hp;
            asset.fuelCapacityLiters = fuel;
            asset.passengerCapacity = seats;
            asset.handlingRating = handling;
            asset.brakingRating = braking;
            asset.defaultBodyColor = body;
            asset.defaultAccentColor = accent;
            asset.description = desc;
            EditorUtility.SetDirty(asset);
            return asset;
        }

        private static MapDataSO CreateMap(string id, string name, string tag, string desc, WeatherPreset weather, int traffic, int diff)
        {
            var asset = LoadOrCreateAsset<MapDataSO>($"Assets/_Project/Data/Maps/{id}.asset");
            asset.mapId = id;
            asset.displayName = name;
            asset.regionTag = tag;
            asset.description = desc;
            asset.gameplaySceneName = GameConstants.SceneGameplayStub;
            asset.defaultWeather = weather;
            asset.trafficDensity = traffic;
            asset.difficultyStars = diff;
            asset.isUnlocked = true;
            EditorUtility.SetDirty(asset);
            return asset;
        }

        private static RouteDataSO CreateRoute(string id, string mapId, string name, string origin, string dest,
            float dist, int mins, int reward, int xp, int stops, string notes)
        {
            var asset = LoadOrCreateAsset<RouteDataSO>($"Assets/_Project/Data/Routes/{id}.asset");
            asset.routeId = id;
            asset.mapId = mapId;
            asset.routeName = name;
            asset.originTerminal = origin;
            asset.destinationTerminal = dest;
            asset.distanceKm = dist;
            asset.estimatedMinutes = mins;
            asset.rewardBDT = reward;
            asset.rewardXP = xp;
            asset.stopsCount = stops;
            asset.briefingNotes = notes;
            EditorUtility.SetDirty(asset);
            return asset;
        }

        private static T LoadOrCreateAsset<T>(string path) where T : ScriptableObject
        {
            var existing = AssetDatabase.LoadAssetAtPath<T>(path);
            if (existing != null) return existing;
            var created = ScriptableObject.CreateInstance<T>();
            AssetDatabase.CreateAsset(created, path);
            return created;
        }

        private static string BuildSplashScene()
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            CreateCamera("Main Camera", new Color(0.04f, 0.06f, 0.09f, 1f));
            CreateEventSystem();

            var boot = new GameObject("_AppBootstrap");
            boot.AddComponent<AppBootstrap>();

            // Splash Canvas
            var canvas = CreateResponsiveCanvas("SplashCanvas", 0);
            var safe = CreateSafeRoot(canvas.transform);

            var bg = CreatePanelImage("Background", safe, new Color(0.04f, 0.07f, 0.11f, 1f));
            StretchFull(bg.rectTransform);

            var logoObj = new GameObject("LogoContainer", typeof(RectTransform), typeof(CanvasGroup));
            logoObj.transform.SetParent(safe, false);
            var logoRt = logoObj.GetComponent<RectTransform>();
            logoRt.anchorMin = new Vector2(0.5f, 0.5f);
            logoRt.anchorMax = new Vector2(0.5f, 0.5f);
            logoRt.sizeDelta = new Vector2(960f, 280f);

            var title = CreateText("Title", logoObj.transform, GameConstants.GameTitle, 64, TextAnchor.MiddleCenter, TextPrimary, FontStyle.Bold);
            title.rectTransform.anchoredPosition = new Vector2(0f, 45f);
            title.rectTransform.sizeDelta = new Vector2(940f, 90f);

            var sub = CreateText("Subtitle", logoObj.transform, GameConstants.GameSubtitle, 24, TextAnchor.MiddleCenter, AccentGold, FontStyle.Bold);
            sub.rectTransform.anchoredPosition = new Vector2(0f, -20f);
            sub.rectTransform.sizeDelta = new Vector2(900f, 45f);

            var status = CreateText("Status", logoObj.transform, "Initializing...", 20, TextAnchor.MiddleCenter, TextMuted, FontStyle.Normal);
            status.rectTransform.anchoredPosition = new Vector2(0f, -95f);
            status.rectTransform.sizeDelta = new Vector2(780f, 40f);

            var splashCtrl = canvas.gameObject.AddComponent<SplashScreenController>();
            splashCtrl.BindUI(logoObj.GetComponent<CanvasGroup>(), status);

            // Persistent Global Loading Overlay Canvas
            BuildPersistentLoadingCanvas();

            string path = "Assets/_Project/Scenes/00_Splash.unity";
            EditorSceneManager.SaveScene(scene, path);
            return path;
        }

        private static void BuildPersistentLoadingCanvas()
        {
            var loadingCanvas = CreateResponsiveCanvas("_GlobalLoadingOverlay", 100);
            var rootPanel = CreatePanelImage("LoadingRoot", loadingCanvas.transform, new Color(0.03f, 0.05f, 0.08f, 0.98f));
            StretchFull(rootPanel.rectTransform);

            var title = CreateText("LoadingTitle", rootPanel.transform, GameConstants.GameTitle, 44, TextAnchor.MiddleCenter, TextPrimary, FontStyle.Bold);
            title.rectTransform.anchoredPosition = new Vector2(0f, 110f);
            title.rectTransform.sizeDelta = new Vector2(820f, 70f);

            var status = CreateText("LoadingStatus", rootPanel.transform, "Loading...", 24, TextAnchor.MiddleCenter, AccentGold, FontStyle.Normal);
            status.rectTransform.anchoredPosition = new Vector2(0f, 20f);
            status.rectTransform.sizeDelta = new Vector2(880f, 44f);

            var slider = CreateSlider("ProgressBar", rootPanel.transform, new Vector2(760f, 26f), new Vector2(0f, -35f));
            var sliderRt = slider.GetComponent<RectTransform>();
            sliderRt.anchorMin = new Vector2(0.5f, 0.5f);
            sliderRt.anchorMax = new Vector2(0.5f, 0.5f);
            sliderRt.anchoredPosition = new Vector2(0f, -35f);
            slider.interactable = false;

            var percent = CreateText("Percent", rootPanel.transform, "0%", 22, TextAnchor.MiddleCenter, TextPrimary, FontStyle.Bold);
            percent.rectTransform.anchoredPosition = new Vector2(0f, -80f);
            percent.rectTransform.sizeDelta = new Vector2(200f, 36f);

            var tip = CreateText("TipText", rootPanel.transform, "Tip: Drive safely across Bangladesh highways.", 20, TextAnchor.MiddleCenter, TextMuted, FontStyle.Italic);
            tip.rectTransform.anchoredPosition = new Vector2(0f, -155f);
            tip.rectTransform.sizeDelta = new Vector2(1050f, 60f);

            var ctrl = loadingCanvas.gameObject.AddComponent<LoadingScreenController>();
            ctrl.BindUI(rootPanel.gameObject, slider, status, percent, tip);
        }

        private static string BuildMainMenuScene(GameCatalogSO catalog)
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            CreateEventSystem();

            var boot = new GameObject("_AppBootstrap");
            boot.AddComponent<AppBootstrap>();

            // 3D URP Garage / Highway Showcase Stage
            Camera cam = CreateCamera("ShowcaseCamera", new Color(0.08f, 0.14f, 0.22f, 1f));
            cam.transform.position = new Vector3(4.8f, 2.3f, 6.2f);
            cam.transform.LookAt(new Vector3(-0.6f, 1.35f, 0f));

            BuildGarageStageLightingAndFloor(cam);

            // Canvas & Safe Area
            var canvas = CreateResponsiveCanvas("DashboardCanvas", 10);
            var safe = CreateSafeRoot(canvas.transform);

            // Top Header HUD (Logo + Currency + Driver Badge)
            var topBar = CreatePanelImage("TopHUD", safe, new Color(0.05f, 0.08f, 0.12f, 0.84f));
            topBar.rectTransform.anchorMin = new Vector2(0f, 1f);
            topBar.rectTransform.anchorMax = new Vector2(1f, 1f);
            topBar.rectTransform.pivot = new Vector2(0.5f, 1f);
            topBar.rectTransform.anchoredPosition = Vector2.zero;
            topBar.rectTransform.sizeDelta = new Vector2(0f, 84f);

            var brandText = CreateText("BrandLogo", topBar.transform, GameConstants.GameTitle, 32, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            brandText.rectTransform.anchorMin = new Vector2(0f, 0f);
            brandText.rectTransform.anchorMax = new Vector2(0.45f, 1f);
            brandText.rectTransform.offsetMin = new Vector2(28f, 0f);
            brandText.rectTransform.offsetMax = Vector2.zero;

            var driverBadge = CreateText("DriverBadge", topBar.transform, "Captain BD | LVL 1", 22, TextAnchor.MiddleRight, TextMuted, FontStyle.Bold);
            driverBadge.rectTransform.anchorMin = new Vector2(0.45f, 0f);
            driverBadge.rectTransform.anchorMax = new Vector2(0.76f, 1f);
            driverBadge.rectTransform.offsetMin = Vector2.zero;
            driverBadge.rectTransform.offsetMax = new Vector2(-16f, 0f);

            var currencyText = CreateText("CurrencyText", topBar.transform, "BDT 50,000", 26, TextAnchor.MiddleRight, AccentGold, FontStyle.Bold);
            currencyText.rectTransform.anchorMin = new Vector2(0.76f, 0f);
            currencyText.rectTransform.anchorMax = new Vector2(1f, 1f);
            currencyText.rectTransform.offsetMin = Vector2.zero;
            currencyText.rectTransform.offsetMax = new Vector2(-28f, 0f);

            var hud = topBar.gameObject.AddComponent<CurrencyDisplayHUD>();
            hud.BindUI(currencyText, driverBadge);

            // Build all 10 Dashboard Panels
            var panels = new List<UIPanel>
            {
                BuildMainMenuPanel(safe),
                BuildGaragePanel(safe),
                BuildBusShopPanel(safe),
                BuildBusCustomizationPanel(safe),
                BuildProfilePanel(safe),
                BuildGameModePanel(safe),
                BuildMapSelectionPanel(safe),
                BuildRouteSelectionPanel(safe),
                BuildMissionBriefingPanel(safe),
                BuildSettingsPanel(safe)
            };

            var navMgr = canvas.gameObject.AddComponent<UINavigationManager>();
            navMgr.RegisterPanels(panels);

            string path = "Assets/_Project/Scenes/01_MainMenu.unity";
            EditorSceneManager.SaveScene(scene, path);
            return path;
        }

        private static void BuildGarageStageLightingAndFloor(Camera cam)
        {
            Shader urpLit = Shader.Find("Universal Render Pipeline/Lit");
            if (urpLit == null) urpLit = Shader.Find("Standard");

            // Key Sun Light
            var sunGo = new GameObject("Directional Sun Light");
            var sun = sunGo.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.intensity = 1.4f;
            sun.color = new Color(1f, 0.96f, 0.88f);
            sun.shadows = LightShadows.Soft;
            sunGo.transform.rotation = Quaternion.Euler(42f, -35f, 0f);

            // Warm Rim Light
            var rimGo = new GameObject("Rim Light");
            var rim = rimGo.AddComponent<Light>();
            rim.type = LightType.Directional;
            rim.intensity = 0.55f;
            rim.color = new Color(0.45f, 0.72f, 1f);
            rimGo.transform.rotation = Quaternion.Euler(20f, 145f, 0f);

            // Garage Asphalt Floor
            var floor = GameObject.CreatePrimitive(PrimitiveType.Plane);
            floor.name = "GarageFloor";
            floor.transform.position = Vector3.zero;
            floor.transform.localScale = new Vector3(5f, 1f, 5f);
            var floorMat = new Material(urpLit);
            floorMat.color = new Color(0.14f, 0.16f, 0.19f, 1f);
            if (floorMat.HasProperty("_Smoothness")) floorMat.SetFloat("_Smoothness", 0.55f);
            floor.GetComponent<Renderer>().sharedMaterial = floorMat;

            // Turntable Platform
            var platform = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            platform.name = "BusTurntablePlatform";
            platform.transform.position = new Vector3(0f, 0.04f, 0f);
            platform.transform.localScale = new Vector3(7.6f, 0.05f, 7.6f);
            var platMat = new Material(urpLit);
            platMat.color = new Color(0.18f, 0.22f, 0.27f, 1f);
            if (platMat.HasProperty("_Metallic")) platMat.SetFloat("_Metallic", 0.35f);
            if (platMat.HasProperty("_Smoothness")) platMat.SetFloat("_Smoothness", 0.72f);
            platform.GetComponent<Renderer>().sharedMaterial = platMat;

            var turntableRoot = new GameObject("BusTurntableRoot").transform;
            turntableRoot.position = new Vector3(0f, 0.09f, 0f);

            var showcaseObj = new GameObject("_BusShowcaseController");
            var showcase = showcaseObj.AddComponent<BusShowcaseController>();
            showcase.ConfigureReferences(turntableRoot, cam);
        }

        private static UIPanel BuildMainMenuPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_MainMenu", parent);
            var panel = panelObj.AddComponent<MainMenuPanel>();
            panel.SetPanelId(MenuPanelId.MainMenu);

            var sidebar = CreateCard("LeftNavCard", panelObj.transform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(36f, -35f), new Vector2(390f, 640f));
            var badge = CreateText("ActiveBusBadge", sidebar, "ACTIVE COACH: DHAKA METRO LOCAL", 18, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(badge.rectTransform, new Vector2(24f, -36f), new Vector2(342f, 36f), true);

            var playBtn = CreateButton("Btn_Play", sidebar, "PLAY GAME", AccentEmerald, new Vector2(24f, -104f), new Vector2(342f, 68f), 26);
            var garageBtn = CreateButton("Btn_Garage", sidebar, "GARAGE", BtnNeutral, new Vector2(24f, -188f), new Vector2(342f, 58f), 22);
            var shopBtn = CreateButton("Btn_BusShop", sidebar, "BUS SHOP", BtnNeutral, new Vector2(24f, -262f), new Vector2(342f, 58f), 22);
            var profileBtn = CreateButton("Btn_Profile", sidebar, "PLAYER PROFILE", BtnNeutral, new Vector2(24f, -336f), new Vector2(342f, 58f), 22);
            var settingsBtn = CreateButton("Btn_Settings", sidebar, "SETTINGS", BtnNeutral, new Vector2(24f, -410f), new Vector2(342f, 58f), 22);
            var exitBtn = CreateButton("Btn_Exit", sidebar, "EXIT", AccentCrimson, new Vector2(24f, -504f), new Vector2(342f, 56f), 22);

            var ver = CreateText("VersionLabel", sidebar, $"{GameConstants.VersionString}  |  URP Cross-Platform", 15, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(ver.rectTransform, new Vector2(24f, -592f), new Vector2(342f, 28f), true);

            panel.BindUI(badge, playBtn, garageBtn, shopBtn, profileBtn, settingsBtn, exitBtn);
            return panel;
        }

        private static UIPanel BuildGaragePanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_Garage", parent);
            var panel = panelObj.AddComponent<GaragePanel>();
            panel.SetPanelId(MenuPanelId.Garage);

            var card = CreateCard("GarageCard", panelObj.transform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(36f, -35f), new Vector2(520f, 650f));
            var header = CreateText("Header", card, "GARAGE — BUS SELECTION", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(24f, -32f), new Vector2(472f, 40f), true);

            var nameTxt = CreateText("BusName", card, "Bus Name", 28, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(nameTxt.rectTransform, new Vector2(24f, -86f), new Vector2(472f, 42f), true);

            var catTxt = CreateText("BusCat", card, "Category", 18, TextAnchor.MiddleLeft, TextMuted, FontStyle.Bold);
            SetRect(catTxt.rectTransform, new Vector2(24f, -128f), new Vector2(472f, 32f), true);

            var specsTxt = CreateText("BusSpecs", card, "Specs...", 19, TextAnchor.UpperLeft, TextPrimary, FontStyle.Normal);
            SetRect(specsTxt.rectTransform, new Vector2(24f, -176f), new Vector2(472f, 230f), true);

            var prevBtn = CreateButton("Btn_Prev", card, "< PREV BUS", BtnNeutral, new Vector2(24f, -430f), new Vector2(226f, 52f), 20);
            var nextBtn = CreateButton("Btn_Next", card, "NEXT BUS >", BtnNeutral, new Vector2(270f, -430f), new Vector2(226f, 52f), 20);

            var selectBtn = CreateButton("Btn_Select", card, "EQUIP BUS", AccentEmerald, new Vector2(24f, -498f), new Vector2(226f, 56f), 20);
            var customBtn = CreateButton("Btn_Customize", card, "CUSTOMIZE", AccentGold, new Vector2(270f, -498f), new Vector2(226f, 56f), 20);

            var shopBtn = CreateButton("Btn_Shop", card, "OPEN BUS SHOP", BtnNeutral, new Vector2(24f, -570f), new Vector2(226f, 52f), 19);
            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(270f, -570f), new Vector2(226f, 52f), 19);

            panel.BindUI(nameTxt, catTxt, specsTxt, selectBtn.GetComponentInChildren<Text>(), prevBtn, nextBtn, selectBtn, customBtn, shopBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildBusShopPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_BusShop", parent);
            var panel = panelObj.AddComponent<BusShopPanel>();
            panel.SetPanelId(MenuPanelId.BusShop);

            var card = CreateCard("ShopCard", panelObj.transform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(36f, -35f), new Vector2(520f, 650f));
            var header = CreateText("Header", card, "BANGLADESH BUS SHOWROOM", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(24f, -32f), new Vector2(472f, 40f), true);

            var nameTxt = CreateText("BusName", card, "Bus Name", 28, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(nameTxt.rectTransform, new Vector2(24f, -86f), new Vector2(472f, 42f), true);

            var priceTxt = CreateText("Price", card, "PRICE: BDT 35,000", 24, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(priceTxt.rectTransform, new Vector2(24f, -132f), new Vector2(472f, 36f), true);

            var specsTxt = CreateText("Specs", card, "Specs...", 19, TextAnchor.UpperLeft, TextPrimary, FontStyle.Normal);
            SetRect(specsTxt.rectTransform, new Vector2(24f, -182f), new Vector2(472f, 210f), true);

            var feedbackTxt = CreateText("Feedback", card, "", 18, TextAnchor.MiddleLeft, TextMuted, FontStyle.Italic);
            SetRect(feedbackTxt.rectTransform, new Vector2(24f, -402f), new Vector2(472f, 34f), true);

            var prevBtn = CreateButton("Btn_Prev", card, "< PREV", BtnNeutral, new Vector2(24f, -456f), new Vector2(226f, 52f), 20);
            var nextBtn = CreateButton("Btn_Next", card, "NEXT >", BtnNeutral, new Vector2(270f, -456f), new Vector2(226f, 52f), 20);
            var buyBtn = CreateButton("Btn_Buy", card, "BUY BUS", AccentEmerald, new Vector2(24f, -524f), new Vector2(472f, 56f), 22);
            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(24f, -592f), new Vector2(472f, 48f), 19);

            panel.BindUI(nameTxt, priceTxt, specsTxt, feedbackTxt, buyBtn.GetComponentInChildren<Text>(), prevBtn, nextBtn, buyBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildBusCustomizationPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_BusCustomization", parent);
            var panel = panelObj.AddComponent<BusCustomizationPanel>();
            panel.SetPanelId(MenuPanelId.BusCustomization);

            var card = CreateCard("CustomCard", panelObj.transform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(36f, -35f), new Vector2(520f, 650f));
            var title = CreateText("Title", card, "CUSTOMIZE COACH", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(title.rectTransform, new Vector2(24f, -32f), new Vector2(472f, 40f), true);

            var bodyLabel = CreateText("BodyLbl", card, "Body Paint (Live 3D Preview)", 19, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(bodyLabel.rectTransform, new Vector2(24f, -90f), new Vector2(472f, 30f), true);

            Color[] bodySwatches = { new Color(0.05f, 0.56f, 0.78f), new Color(0.05f, 0.42f, 0.28f), new Color(0.77f, 0.15f, 0.18f), new Color(0.94f, 0.96f, 0.97f), new Color(0.12f, 0.16f, 0.23f) };
            var bodyBtns = new Button[bodySwatches.Length];
            for (int i = 0; i < bodySwatches.Length; i++)
            {
                bodyBtns[i] = CreateButton($"BodyColor_{i}", card, "", bodySwatches[i], new Vector2(24f + i * 94f, -134f), new Vector2(82f, 48f), 14);
            }

            var accentLabel = CreateText("AccentLbl", card, "Livery Stripe Accent", 19, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(accentLabel.rectTransform, new Vector2(24f, -206f), new Vector2(472f, 30f), true);

            Color[] accentSwatches = { new Color(0.96f, 0.72f, 0.11f), Color.white, new Color(0.86f, 0.15f, 0.15f), new Color(0.06f, 0.72f, 0.51f) };
            var accentBtns = new Button[accentSwatches.Length];
            for (int i = 0; i < accentSwatches.Length; i++)
            {
                accentBtns[i] = CreateButton($"AccentColor_{i}", card, "", accentSwatches[i], new Vector2(24f + i * 116f, -250f), new Vector2(104f, 48f), 14);
            }

            var ledToggle = CreateToggle("Toggle_LED", card, "Front LED Route Nameplate", new Vector2(24f, -326f), new Vector2(420f, 38f));

            var upgradeStatus = CreateText("UpgradeStatus", card, "Engine Lv.1/5 | Brakes Lv.1/5", 19, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(upgradeStatus.rectTransform, new Vector2(24f, -384f), new Vector2(472f, 54f), true);

            var engineBtn = CreateButton("Btn_UpgradeEngine", card, "UPGRADE ENGINE", AccentEmerald, new Vector2(24f, -456f), new Vector2(226f, 56f), 18);
            var brakeBtn = CreateButton("Btn_UpgradeBrake", card, "UPGRADE BRAKES", AccentEmerald, new Vector2(270f, -456f), new Vector2(226f, 56f), 18);
            var backBtn = CreateButton("Btn_Back", card, "BACK TO GARAGE", AccentCrimson, new Vector2(24f, -556f), new Vector2(472f, 52f), 20);

            panel.BindUI(title, upgradeStatus, bodyBtns, accentBtns, ledToggle, engineBtn, brakeBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildProfilePanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_PlayerProfile", parent);
            var panel = panelObj.AddComponent<PlayerProfilePanel>();
            panel.SetPanelId(MenuPanelId.PlayerProfile);

            var card = CreateCard("ProfileCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(760f, 640f));
            var header = CreateText("Header", card, "PLAYER PROFILE & CAREER STATS", 28, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -32f), new Vector2(696f, 42f), true);

            var driverLbl = CreateText("DriverLbl", card, "Driver Name:", 19, TextAnchor.MiddleLeft, TextMuted, FontStyle.Bold);
            SetRect(driverLbl.rectTransform, new Vector2(32f, -94f), new Vector2(220f, 34f), true);
            var driverInput = CreateInputField("Input_DriverName", card, "Captain BD", new Vector2(32f, -134f), new Vector2(696f, 48f));

            var compLbl = CreateText("CompLbl", card, "Transport Company Name:", 19, TextAnchor.MiddleLeft, TextMuted, FontStyle.Bold);
            SetRect(compLbl.rectTransform, new Vector2(32f, -198f), new Vector2(320f, 34f), true);
            var compInput = CreateInputField("Input_CompanyName", card, "Bengal Express Lines", new Vector2(32f, -238f), new Vector2(696f, 48f));

            var stats = CreateText("StatsText", card, "Stats...", 20, TextAnchor.UpperLeft, TextPrimary, FontStyle.Normal);
            SetRect(stats.rectTransform, new Vector2(32f, -306f), new Vector2(696f, 180f), true);

            var feedback = CreateText("Feedback", card, "", 18, TextAnchor.MiddleLeft, AccentGold, FontStyle.Italic);
            SetRect(feedback.rectTransform, new Vector2(32f, -490f), new Vector2(696f, 32f), true);

            var saveBtn = CreateButton("Btn_SaveProfile", card, "SAVE PROFILE", AccentEmerald, new Vector2(32f, -540f), new Vector2(220f, 54f), 20);
            var resetBtn = CreateButton("Btn_ResetSave", card, "RESET SAVE", BtnNeutral, new Vector2(270f, -540f), new Vector2(220f, 54f), 20);
            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(508f, -540f), new Vector2(220f, 54f), 20);

            panel.BindUI(driverInput, compInput, stats, feedback, saveBtn, resetBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildGameModePanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_GameModes", parent);
            var panel = panelObj.AddComponent<GameModePanel>();
            panel.SetPanelId(MenuPanelId.GameModes);

            var card = CreateCard("ModesCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(820f, 640f));
            var header = CreateText("Header", card, "SELECT GAME MODE", 28, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -32f), new Vector2(756f, 42f), true);

            var careerBtn = CreateButton("Btn_Career", card, "CAREER MODE — Build Your Bangladesh Bus Company", AccentEmerald, new Vector2(32f, -98f), new Vector2(756f, 62f), 21);
            var freeBtn = CreateButton("Btn_FreeDrive", card, "FREE DRIVE — Explore Maps & Highways Freely", BtnNeutral, new Vector2(32f, -174f), new Vector2(756f, 62f), 21);
            var passBtn = CreateButton("Btn_Passenger", card, "PASSENGER TRANSPORT — Terminal-to-Terminal Service", BtnNeutral, new Vector2(32f, -250f), new Vector2(756f, 62f), 21);
            var timeBtn = CreateButton("Btn_TimeChallenge", card, "TIME CHALLENGE — Beat Highway Express Schedules", BtnNeutral, new Vector2(32f, -326f), new Vector2(756f, 62f), 21);
            var mpBtn = CreateButton("Btn_Multiplayer", card, "MULTIPLAYER CONVOY (Architecture Ready — Future Update)", new Color(0.20f, 0.22f, 0.26f, 0.85f), new Vector2(32f, -402f), new Vector2(756f, 58f), 19);

            var desc = CreateText("ModeDesc", card, "", 19, TextAnchor.MiddleLeft, TextMuted, FontStyle.Italic);
            SetRect(desc.rectTransform, new Vector2(32f, -478f), new Vector2(756f, 56f), true);

            var backBtn = CreateButton("Btn_Back", card, "BACK TO MAIN MENU", AccentCrimson, new Vector2(32f, -552f), new Vector2(300f, 52f), 20);

            panel.BindUI(careerBtn, freeBtn, passBtn, timeBtn, mpBtn, desc, backBtn);
            return panel;
        }

        private static UIPanel BuildMapSelectionPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_MapSelection", parent);
            var panel = panelObj.AddComponent<MapSelectionPanel>();
            panel.SetPanelId(MenuPanelId.MapSelection);

            var card = CreateCard("MapCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(820f, 560f));
            var header = CreateText("Header", card, "SELECT BANGLADESH MAP (9 REGIONS)", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -32f), new Vector2(756f, 40f), true);

            var title = CreateText("MapTitle", card, "Dhaka", 34, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(title.rectTransform, new Vector2(32f, -94f), new Vector2(756f, 48f), true);

            var details = CreateText("MapDetails", card, "Details...", 21, TextAnchor.UpperLeft, TextMuted, FontStyle.Normal);
            SetRect(details.rectTransform, new Vector2(32f, -158f), new Vector2(756f, 210f), true);

            var prevBtn = CreateButton("Btn_PrevMap", card, "< PREVIOUS MAP", BtnNeutral, new Vector2(32f, -390f), new Vector2(364f, 56f), 20);
            var nextBtn = CreateButton("Btn_NextMap", card, "NEXT MAP >", BtnNeutral, new Vector2(424f, -390f), new Vector2(364f, 56f), 20);

            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(32f, -468f), new Vector2(364f, 56f), 20);
            var contBtn = CreateButton("Btn_Continue", card, "SELECT ROUTE >", AccentEmerald, new Vector2(424f, -468f), new Vector2(364f, 56f), 22);

            panel.BindUI(title, details, prevBtn, nextBtn, contBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildRouteSelectionPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_RouteSelection", parent);
            var panel = panelObj.AddComponent<RouteSelectionPanel>();
            panel.SetPanelId(MenuPanelId.RouteSelection);

            var card = CreateCard("RouteCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(820f, 560f));
            var header = CreateText("Header", card, "SELECT ROUTE", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -32f), new Vector2(756f, 40f), true);

            var nameTxt = CreateText("RouteName", card, "Route Name", 28, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Bold);
            SetRect(nameTxt.rectTransform, new Vector2(32f, -94f), new Vector2(756f, 46f), true);

            var details = CreateText("RouteDetails", card, "Details...", 20, TextAnchor.UpperLeft, TextMuted, FontStyle.Normal);
            SetRect(details.rectTransform, new Vector2(32f, -156f), new Vector2(756f, 214f), true);

            var prevBtn = CreateButton("Btn_PrevRoute", card, "< PREV ROUTE", BtnNeutral, new Vector2(32f, -390f), new Vector2(364f, 56f), 20);
            var nextBtn = CreateButton("Btn_NextRoute", card, "NEXT ROUTE >", BtnNeutral, new Vector2(424f, -390f), new Vector2(364f, 56f), 20);

            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(32f, -468f), new Vector2(364f, 56f), 20);
            var contBtn = CreateButton("Btn_Continue", card, "MISSION BRIEFING >", AccentEmerald, new Vector2(424f, -468f), new Vector2(364f, 56f), 22);

            panel.BindUI(nameTxt, details, prevBtn, nextBtn, contBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildMissionBriefingPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_MissionBriefing", parent);
            var panel = panelObj.AddComponent<MissionBriefingPanel>();
            panel.SetPanelId(MenuPanelId.MissionBriefing);

            var card = CreateCard("BriefingCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(820f, 580f));
            var header = CreateText("Header", card, "MISSION BRIEFING — READY FOR DEPARTURE", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -32f), new Vector2(756f, 40f), true);

            var summary = CreateText("BriefingSummary", card, "Summary...", 21, TextAnchor.UpperLeft, TextPrimary, FontStyle.Normal);
            SetRect(summary.rectTransform, new Vector2(32f, -94f), new Vector2(756f, 360f), true);

            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(32f, -482f), new Vector2(340f, 60f), 22);
            var startBtn = CreateButton("Btn_StartMission", card, "START DRIVING >", AccentEmerald, new Vector2(400f, -482f), new Vector2(388f, 60f), 24);

            panel.BindUI(summary, startBtn, backBtn);
            return panel;
        }

        private static UIPanel BuildSettingsPanel(Transform parent)
        {
            var panelObj = CreatePanelRoot("Panel_Settings", parent);
            var panel = panelObj.AddComponent<SettingsPanel>();
            panel.SetPanelId(MenuPanelId.Settings);

            var card = CreateCard("SettingsCard", panelObj.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -35f), new Vector2(960f, 680f));
            var header = CreateText("Header", card, "SETTINGS — GRAPHICS, AUDIO & CONTROLS", 26, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(header.rectTransform, new Vector2(32f, -28f), new Vector2(896f, 40f), true);

            // Left Column: Graphics & Platform
            var gLbl = CreateText("GLbl", card, "GRAPHICS (URP)", 20, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(gLbl.rectTransform, new Vector2(32f, -84f), new Vector2(420f, 30f), true);

            var qualBtn = CreateButton("Btn_Quality", card, "Graphics: High", BtnNeutral, new Vector2(32f, -124f), new Vector2(420f, 48f), 19);
            var fpsBtn = CreateButton("Btn_FPS", card, "Target FPS: 60", BtnNeutral, new Vector2(32f, -184f), new Vector2(420f, 48f), 19);
            var resBtn = CreateButton("Btn_Resolution", card, "Resolution: 1920x1080", BtnNeutral, new Vector2(32f, -244f), new Vector2(420f, 48f), 19);
            var shadowsTgl = CreateToggle("Toggle_Shadows", card, "Real-Time PBR Shadows", new Vector2(32f, -310f), new Vector2(420f, 36f));
            var fullTgl = CreateToggle("Toggle_Fullscreen", card, "Fullscreen Mode (PC)", new Vector2(32f, -358f), new Vector2(420f, 36f));

            // Right Column: Audio & Controls
            var aLbl = CreateText("ALbl", card, "AUDIO & CONTROLS", 20, TextAnchor.MiddleLeft, AccentGold, FontStyle.Bold);
            SetRect(aLbl.rectTransform, new Vector2(496f, -84f), new Vector2(420f, 30f), true);

            var mLbl = CreateText("MasterLbl", card, "Master Volume", 17, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(mLbl.rectTransform, new Vector2(496f, -120f), new Vector2(200f, 24f), true);
            var masterSld = CreateSlider("Slider_Master", card, new Vector2(420f, 24f), new Vector2(706f, -158f));

            var muLbl = CreateText("MusicLbl", card, "Music Volume", 17, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(muLbl.rectTransform, new Vector2(496f, -184f), new Vector2(200f, 24f), true);
            var musicSld = CreateSlider("Slider_Music", card, new Vector2(420f, 24f), new Vector2(706f, -222f));

            var sLbl = CreateText("SfxLbl", card, "SFX & Engine Volume", 17, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(sLbl.rectTransform, new Vector2(496f, -248f), new Vector2(240f, 24f), true);
            var sfxSld = CreateSlider("Slider_SFX", card, new Vector2(420f, 24f), new Vector2(706f, -286f));

            var ctrlBtn = CreateButton("Btn_ControlScheme", card, "Controls: TouchButtons", BtnNeutral, new Vector2(496f, -326f), new Vector2(420f, 48f), 19);
            var sensLbl = CreateText("SensLbl", card, "Steering Sensitivity", 17, TextAnchor.MiddleLeft, TextMuted, FontStyle.Normal);
            SetRect(sensLbl.rectTransform, new Vector2(496f, -388f), new Vector2(240f, 24f), true);
            var sensSld = CreateSlider("Slider_Sens", card, new Vector2(420f, 24f), new Vector2(706f, -426f));
            sensSld.minValue = 0.4f;
            sensSld.maxValue = 2.0f;
            var autoGearTgl = CreateToggle("Toggle_AutoGear", card, "Automatic Transmission", new Vector2(496f, -464f), new Vector2(420f, 36f));

            var feedback = CreateText("Feedback", card, "", 19, TextAnchor.MiddleLeft, AccentGold, FontStyle.Italic);
            SetRect(feedback.rectTransform, new Vector2(32f, -530f), new Vector2(896f, 34f), true);

            var saveBtn = CreateButton("Btn_ApplySave", card, "APPLY & SAVE", AccentEmerald, new Vector2(32f, -584f), new Vector2(420f, 56f), 22);
            var backBtn = CreateButton("Btn_Back", card, "BACK", AccentCrimson, new Vector2(496f, -584f), new Vector2(420f, 56f), 22);

            // Attach PlatformUIAdapter so PC-only resolution/fullscreen controls hide cleanly on Android
            var adapter = panelObj.AddComponent<PlatformUIAdapter>();
            adapter.Configure(null, new[] { resBtn.gameObject, fullTgl.gameObject }, null);

            panel.BindUI(
                qualBtn, qualBtn.GetComponentInChildren<Text>(),
                fpsBtn, fpsBtn.GetComponentInChildren<Text>(),
                shadowsTgl, fullTgl,
                resBtn, resBtn.GetComponentInChildren<Text>(),
                masterSld, musicSld, sfxSld,
                ctrlBtn, ctrlBtn.GetComponentInChildren<Text>(),
                sensSld, autoGearTgl,
                feedback, saveBtn, backBtn);

            return panel;
        }

        private static string BuildGameplayStubScene()
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            CreateCamera("GameplayCamera", new Color(0.16f, 0.24f, 0.34f, 1f));
            CreateEventSystem();

            var boot = new GameObject("_AppBootstrap");
            boot.AddComponent<AppBootstrap>();

            var canvas = CreateResponsiveCanvas("GameplayStubCanvas", 10);
            var safe = CreateSafeRoot(canvas.transform);

            var card = CreateCard("StubCard", safe, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(860f, 520f));
            var summary = CreateText("SessionSummary", card, "Loading Session...", 22, TextAnchor.UpperLeft, TextPrimary, FontStyle.Normal);
            SetRect(summary.rectTransform, new Vector2(36f, -36f), new Vector2(788f, 448f), true);

            var stub = canvas.gameObject.AddComponent<GameplaySessionStub>();
            stub.BindUI(summary);

            // Top-Right Pause Trigger Button (Touch + Mouse friendly)
            var pauseBtn = CreateButton("Btn_PauseHUD", safe, "PAUSE (ESC)", AccentGold, new Vector2(-28f, -28f), new Vector2(190f, 56f), 20);
            pauseBtn.GetComponent<RectTransform>().anchorMin = new Vector2(1f, 1f);
            pauseBtn.GetComponent<RectTransform>().anchorMax = new Vector2(1f, 1f);
            pauseBtn.GetComponent<RectTransform>().pivot = new Vector2(1f, 1f);
            pauseBtn.GetComponent<RectTransform>().anchoredPosition = new Vector2(-28f, -28f);

            // Pause Overlay
            var pauseOverlay = CreatePanelImage("PauseOverlay", safe, new Color(0.02f, 0.04f, 0.07f, 0.88f));
            StretchFull(pauseOverlay.rectTransform);
            var pCard = CreateCard("PauseCard", pauseOverlay.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(460f, 400f));
            var pTitle = CreateText("PauseTitle", pCard, "GAME PAUSED", 30, TextAnchor.MiddleCenter, AccentGold, FontStyle.Bold);
            SetRect(pTitle.rectTransform, new Vector2(24f, -34f), new Vector2(412f, 46f), true);

            var resumeBtn = CreateButton("Btn_Resume", pCard, "RESUME", AccentEmerald, new Vector2(40f, -116f), new Vector2(380f, 58f), 22);
            var restartBtn = CreateButton("Btn_Restart", pCard, "RESTART ROUTE", BtnNeutral, new Vector2(40f, -194f), new Vector2(380f, 58f), 22);
            var menuBtn = CreateButton("Btn_MainMenu", pCard, "RETURN TO MAIN MENU", AccentCrimson, new Vector2(40f, -272f), new Vector2(380f, 58f), 22);

            var pauseCtrl = canvas.gameObject.AddComponent<PauseMenuController>();
            pauseCtrl.BindUI(pauseOverlay.gameObject, pauseBtn, resumeBtn, restartBtn, menuBtn);

            string path = "Assets/_Project/Scenes/02_GameplayStub.unity";
            EditorSceneManager.SaveScene(scene, path);
            return path;
        }

        // ===================== UI FACTORY HELPERS =====================

        private static Camera CreateCamera(string name, Color bgColor)
        {
            var camGo = new GameObject(name);
            camGo.tag = "MainCamera";
            var cam = camGo.AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = bgColor;
            camGo.AddComponent<AudioListener>();
            return cam;
        }

        private static void CreateEventSystem()
        {
            var es = new GameObject("EventSystem");
            es.AddComponent<EventSystem>();
            es.AddComponent<StandaloneInputModule>();
        }

        private static Canvas CreateResponsiveCanvas(string name, int sortOrder)
        {
            var go = new GameObject(name);
            var canvas = go.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = sortOrder;
            var scaler = go.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1920f, 1080f);
            scaler.matchWidthOrHeight = 0.5f;
            go.AddComponent<GraphicRaycaster>();
            var adapter = go.AddComponent<PlatformUIAdapter>();
            adapter.Configure(scaler);
            return canvas;
        }

        private static Transform CreateSafeRoot(Transform parent)
        {
            var go = new GameObject("SafeAreaRoot", typeof(RectTransform), typeof(SafeAreaFitter));
            go.transform.SetParent(parent, false);
            StretchFull(go.GetComponent<RectTransform>());
            return go.transform;
        }

        private static GameObject CreatePanelRoot(string name, Transform parent)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(CanvasGroup));
            go.transform.SetParent(parent, false);
            StretchFull(go.GetComponent<RectTransform>());
            return go;
        }

        private static Transform CreateCard(string name, Transform parent, Vector2 anchorMin, Vector2 anchorMax, Vector2 pivot, Vector2 pos, Vector2 size)
        {
            var img = CreatePanelImage(name, parent, CardDark);
            var rt = img.rectTransform;
            rt.anchorMin = anchorMin;
            rt.anchorMax = anchorMax;
            rt.pivot = pivot;
            rt.anchoredPosition = pos;
            rt.sizeDelta = size;
            return img.transform;
        }

        private static Image CreatePanelImage(string name, Transform parent, Color color)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image));
            go.transform.SetParent(parent, false);
            var img = go.GetComponent<Image>();
            img.color = color;
            return img;
        }

        private static Text CreateText(string name, Transform parent, string text, int fontSize, TextAnchor align, Color color, FontStyle style)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Text));
            go.transform.SetParent(parent, false);
            var t = go.GetComponent<Text>();
            t.font = uiFont;
            t.text = text;
            t.fontSize = fontSize;
            t.alignment = align;
            t.color = color;
            t.fontStyle = style;
            t.horizontalOverflow = HorizontalWrapMode.Wrap;
            t.verticalOverflow = VerticalWrapMode.Overflow;
            return t;
        }

        private static Button CreateButton(string name, Transform parent, string label, Color bgColor, Vector2 posTopLeft, Vector2 size, int fontSize)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(Button));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            SetRect(rt, posTopLeft, size, true);

            var img = go.GetComponent<Image>();
            img.color = bgColor;

            var btn = go.GetComponent<Button>();
            var colors = btn.colors;
            colors.highlightedColor = bgColor * 1.15f;
            colors.pressedColor = bgColor * 0.85f;
            colors.disabledColor = new Color(0.28f, 0.30f, 0.34f, 0.7f);
            btn.colors = colors;

            var txt = CreateText("Label", go.transform, label, fontSize, TextAnchor.MiddleCenter, TextPrimary, FontStyle.Bold);
            StretchFull(txt.rectTransform);
            return btn;
        }

        private static Toggle CreateToggle(string name, Transform parent, string label, Vector2 posTopLeft, Vector2 size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Toggle));
            go.transform.SetParent(parent, false);
            SetRect(go.GetComponent<RectTransform>(), posTopLeft, size, true);

            var bg = CreatePanelImage("Background", go.transform, BtnNeutral);
            SetRect(bg.rectTransform, new Vector2(0f, -4f), new Vector2(28f, 28f), true);

            var check = CreatePanelImage("Checkmark", bg.transform, AccentEmerald);
            check.rectTransform.anchorMin = new Vector2(0.18f, 0.18f);
            check.rectTransform.anchorMax = new Vector2(0.82f, 0.82f);
            check.rectTransform.offsetMin = Vector2.zero;
            check.rectTransform.offsetMax = Vector2.zero;

            var txt = CreateText("Label", go.transform, label, 19, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Normal);
            SetRect(txt.rectTransform, new Vector2(42f, 0f), new Vector2(size.x - 44f, size.y), true);

            var toggle = go.GetComponent<Toggle>();
            toggle.targetGraphic = bg;
            toggle.graphic = check;
            toggle.isOn = true;
            return toggle;
        }

        private static Slider CreateSlider(string name, Transform parent, Vector2 size, Vector2 pos)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Slider));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = new Vector2(0f, 1f);
            rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.anchoredPosition = pos;
            rt.sizeDelta = size;

            var bg = CreatePanelImage("Background", go.transform, BtnNeutral);
            StretchFull(bg.rectTransform);

            var fillArea = new GameObject("Fill Area", typeof(RectTransform));
            fillArea.transform.SetParent(go.transform, false);
            StretchFull(fillArea.GetComponent<RectTransform>());

            var fill = CreatePanelImage("Fill", fillArea.transform, AccentEmerald);
            StretchFull(fill.rectTransform);

            var slider = go.GetComponent<Slider>();
            slider.fillRect = fill.rectTransform;
            slider.minValue = 0f;
            slider.maxValue = 1f;
            slider.value = 0.8f;
            return slider;
        }

        private static InputField CreateInputField(string name, Transform parent, string placeholderText, Vector2 posTopLeft, Vector2 size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(InputField));
            go.transform.SetParent(parent, false);
            SetRect(go.GetComponent<RectTransform>(), posTopLeft, size, true);
            go.GetComponent<Image>().color = BtnNeutral;

            var textComp = CreateText("Text", go.transform, "", 20, TextAnchor.MiddleLeft, TextPrimary, FontStyle.Normal);
            textComp.rectTransform.anchorMin = Vector2.zero;
            textComp.rectTransform.anchorMax = Vector2.one;
            textComp.rectTransform.offsetMin = new Vector2(14f, 4f);
            textComp.rectTransform.offsetMax = new Vector2(-14f, -4f);

            var placeholder = CreateText("Placeholder", go.transform, placeholderText, 20, TextAnchor.MiddleLeft, TextMuted, FontStyle.Italic);
            placeholder.rectTransform.anchorMin = Vector2.zero;
            placeholder.rectTransform.anchorMax = Vector2.one;
            placeholder.rectTransform.offsetMin = new Vector2(14f, 4f);
            placeholder.rectTransform.offsetMax = new Vector2(-14f, -4f);

            var input = go.GetComponent<InputField>();
            input.textComponent = textComp;
            input.placeholder = placeholder;
            return input;
        }

        private static void StretchFull(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = Vector2.zero;
            rt.offsetMax = Vector2.zero;
        }

        private static void SetRect(RectTransform rt, Vector2 posTopLeft, Vector2 size, bool topLeftAnchor)
        {
            if (topLeftAnchor)
            {
                rt.anchorMin = new Vector2(0f, 1f);
                rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0f, 1f);
            }
            rt.anchoredPosition = posTopLeft;
            rt.sizeDelta = size;
        }
    }
}
#endif
