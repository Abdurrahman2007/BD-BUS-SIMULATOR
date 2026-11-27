using UnityEngine;

namespace BDBusSimulator.Data
{
    [CreateAssetMenu(fileName = "MapData", menuName = "BD Bus Simulator/Data/Map Data")]
    public class MapDataSO : ScriptableObject
    {
        [Header("Region Info")]
        public string mapId = "map_dhaka";
        public string displayName = "Dhaka Division";
        public string regionTag = "Capital Metro & Flyovers";
        [TextArea(2, 4)]
        public string description = "Dense urban boulevards, elevated expressways, and busy intercity terminals.";
        public string gameplaySceneName = "02_GameplayStub";

        [Header("Environment & Difficulty")]
        public WeatherPreset defaultWeather = WeatherPreset.ClearSunny;
        [Range(1, 5)] public int trafficDensity = 4;
        [Range(1, 5)] public int difficultyStars = 3;
        public bool isUnlocked = true;
        public Sprite previewSprite;
    }
}
