using System.Collections.Generic;
using UnityEngine;

namespace BDBusSimulator.Data
{
    [CreateAssetMenu(fileName = "GameCatalog", menuName = "BD Bus Simulator/Data/Game Catalog")]
    public class GameCatalogSO : ScriptableObject
    {
        public List<BusDataSO> buses = new List<BusDataSO>();
        public List<MapDataSO> maps = new List<MapDataSO>();
        public List<RouteDataSO> routes = new List<RouteDataSO>();

        public BusDataSO GetBusById(string busId)
        {
            if (string.IsNullOrEmpty(busId) && buses.Count > 0) return buses[0];
            for (int i = 0; i < buses.Count; i++)
            {
                if (buses[i] != null && buses[i].busId == busId) return buses[i];
            }
            return buses.Count > 0 ? buses[0] : null;
        }

        public MapDataSO GetMapById(string mapId)
        {
            if (string.IsNullOrEmpty(mapId) && maps.Count > 0) return maps[0];
            for (int i = 0; i < maps.Count; i++)
            {
                if (maps[i] != null && maps[i].mapId == mapId) return maps[i];
            }
            return maps.Count > 0 ? maps[0] : null;
        }

        public List<RouteDataSO> GetRoutesForMap(string mapId)
        {
            var result = new List<RouteDataSO>();
            for (int i = 0; i < routes.Count; i++)
            {
                if (routes[i] != null && routes[i].mapId == mapId)
                {
                    result.Add(routes[i]);
                }
            }
            if (result.Count == 0 && routes.Count > 0)
            {
                result.Add(routes[0]);
            }
            return result;
        }
    }
}
