using System;

namespace BDBusSimulator.Data
{
    public enum GameModeType
    {
        Career,
        FreeDrive,
        PassengerTransport,
        TimeChallenge,
        Multiplayer
    }

    public enum BusCategory
    {
        IntercityCoach,
        LocalBus,
        DoubleDecker,
        ACBus,
        NonACBus
    }

    public enum ControlSchemeType
    {
        TouchButtons,
        SteeringWheel,
        TiltAccelerometer,
        KeyboardMouse
    }

    public enum GraphicsPreset
    {
        Low = 0,
        Medium = 1,
        High = 2,
        Ultra = 3
    }

    public enum WeatherPreset
    {
        ClearSunny,
        MonsoonRain,
        FoggyMorning,
        NightHighway
    }

    public enum MenuPanelId
    {
        None,
        MainMenu,
        PlayerProfile,
        Garage,
        BusShop,
        BusCustomization,
        GameModes,
        MapSelection,
        RouteSelection,
        MissionBriefing,
        Settings
    }
}
