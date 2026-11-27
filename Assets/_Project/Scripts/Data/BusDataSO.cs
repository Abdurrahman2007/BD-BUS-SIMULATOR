using UnityEngine;

namespace BDBusSimulator.Data
{
    [CreateAssetMenu(fileName = "BusData", menuName = "BD Bus Simulator/Data/Bus Data")]
    public class BusDataSO : ScriptableObject
    {
        [Header("Identity")]
        public string busId = "bus_padma_ac";
        public string displayName = "Padma Express AC";
        public string manufacturer = "BD Coachworks";
        public BusCategory category = BusCategory.IntercityCoach;
        public bool hasAC = true;
        public bool isDoubleDecker = false;
        [TextArea(2, 4)]
        public string description = "Long-distance intercity AC coach built for Dhaka to Cox's Bazar highways.";

        [Header("Economy & Unlock")]
        public int priceBDT = 0;
        public int requiredLevel = 1;
        public bool unlockedByDefault = false;

        [Header("Technical Specs (Stage 2 Ready)")]
        [Range(60, 160)] public float topSpeedKmh = 120f;
        [Range(150, 500)] public float horsepower = 340f;
        [Range(100, 600)] public float fuelCapacityLiters = 380f;
        [Range(25, 90)] public int passengerCapacity = 42;
        [Range(1f, 10f)] public float handlingRating = 7.8f;
        [Range(1f, 10f)] public float brakingRating = 8.2f;

        [Header("Visuals & 3D Model")]
        public Color defaultBodyColor = new Color(0.08f, 0.56f, 0.78f, 1f);
        public Color defaultAccentColor = new Color(0.95f, 0.72f, 0.12f, 1f);
        public float busLengthMeters = 12.2f;
        public float busHeightMeters = 3.6f;
        public GameObject busPrefab;
        public Sprite thumbnail;
    }
}
