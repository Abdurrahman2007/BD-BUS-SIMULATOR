using UnityEngine;

namespace BDBusSimulator.Data
{
    [CreateAssetMenu(fileName = "RouteData", menuName = "BD Bus Simulator/Data/Route Data")]
    public class RouteDataSO : ScriptableObject
    {
        [Header("Route Identity")]
        public string routeId = "route_dhaka_padma";
        public string mapId = "map_padma_bridge";
        public string routeName = "Dhaka (Sayedabad) -> Mawa -> Padma Bridge";
        public string originTerminal = "Sayedabad Bus Terminal";
        public string destinationTerminal = "Jajira South Toll Plaza";

        [Header("Mission Parameters")]
        public float distanceKm = 48.5f;
        public int estimatedMinutes = 18;
        public int rewardBDT = 12500;
        public int rewardXP = 220;
        public int stopsCount = 4;
        [TextArea(2, 4)]
        public string briefingNotes = "Maintain lane discipline on the Dhaka-Mawa Expressway, slow down at the Mawa toll plaza, and watch crosswinds across Padma Bridge.";
    }
}
