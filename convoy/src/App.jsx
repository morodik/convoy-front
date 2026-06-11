import { useState } from 'react'
import SplashScreen  from './screens/SplashScreen'
import AuthScreen    from './screens/AuthScreen'
import MapScreen     from './screens/MapScreen'
import ChatScreen    from './screens/ChatScreen'
import ProfileScreen from './screens/ProfileScreen'

// Screen identifiers — single source of truth
export const SCREENS = {
  SPLASH:  'splash',
  AUTH:    'auth',
  MAP:     'map',
  CHAT:    'chat',
  PROFILE: 'profile',
  FRIENDS: 'friends',   // отдельный ID → карта не подсвечивается
  GROUPS:  'groups',    // отдельный ID → карта не подсвечивается
}

// Каждый пункт навигации имеет уникальный screen-ID
const NAV_ITEMS = [
  { label: 'Карта',   screen: SCREENS.MAP },
  { label: 'Чат',     screen: SCREENS.CHAT },
  { label: 'Друзья',  screen: SCREENS.FRIENDS },
  { label: 'Группы',  screen: SCREENS.GROUPS },
]

export default function App() {
  const [screen, setScreen] = useState(SCREENS.SPLASH)
  const [user,   setUser]   = useState(null)   // { username: string }

  const navigate = (target) => setScreen(target)

 const handleAuthSuccess = (sessionData) => {
  setUser(sessionData)          // sessionData уже содержит { username, type, ... }
  setScreen(SCREENS.MAP)
}

  const handleSignOut = () => {
    setUser(null)
    setScreen(SCREENS.SPLASH)
  }

  const sharedProps = {
    navItems:      NAV_ITEMS,
    currentScreen: screen,
    user,
    onNavigate:    navigate,
    onSignOut:     handleSignOut,
  }

  switch (screen) {
    case SCREENS.SPLASH:
      return (
        <SplashScreen
          onStart  ={() => navigate(SCREENS.AUTH)}
          onSignIn ={() => navigate(SCREENS.AUTH)}
        />
      )

    case SCREENS.AUTH:
      return (
        <AuthScreen
          onBack   ={() => navigate(SCREENS.SPLASH)}
          onSuccess={handleAuthSuccess}
        />
      )

    case SCREENS.MAP:
      return <MapScreen     {...sharedProps} />

    case SCREENS.CHAT:
      return <ChatScreen    {...sharedProps} />

    case SCREENS.PROFILE:
      return <ProfileScreen {...sharedProps} />

    // Друзья и Группы пока показывают карту, но каждый подсвечивает только свой пункт
    case SCREENS.FRIENDS:
    case SCREENS.GROUPS:
      return <MapScreen {...sharedProps} />

    default:
      return <SplashScreen onStart={() => navigate(SCREENS.AUTH)} />
  }
}