import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import e3itLogo from './assets/e3it.svg'
import { NavBar } from './components/NavBar.jsx'
import { Title } from './components/Title.jsx'
import { Footer } from './components/Footer.jsx'
import './App.css'
import { Text, Pressable } from 'react-native-web'

import BurgerBar from './components/BurgerBar'
import { useAuth } from './context/AuthContext'

function App() {
  const [count, setCount] = useState(0)
  const { isLoggedIn, login, logout } = useAuth()

  return (
    <>
      <NavBar />

      <Title>This is a title component</Title>

      <header className="flex justify-end p-4">
        <BurgerBar />
      </header>

      <section id="center">
        <div className="hero">
          <img
            src={heroImg}
            className="base"
            width="170"
            height="179"
            alt=""
          />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
      </section>

      <button
        onClick={() =>
          isLoggedIn
            ? logout()
            : login({ email: 'test@test.com' })
        }
      >
        Toggle login (test only)
      </button>

      <Pressable
        disabled={false}
        onPress={() => alert('Pressed!')}
        style={{ backgroundColor: 'gray', padding: 12 }}
      >
        <Text className="text-white font-bold bg-black">
          Pressable
        </Text>
      </Pressable>

      <p className="text-cyan-500">
        These are test lines:<br />
        1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9<br />10<br />
        11<br />12<br />13<br />14<br />15<br />16<br />17<br />18<br />19<br />20<br />
        21<br />22<br />23<br />24<br />25<br />26<br />27<br />28<br />29<br />30<br />
        31<br />32<br />33<br />34<br />35<br />36<br />37<br />38<br />39<br />40<br />
        41<br />42<br />43<br />44<br />45<br />46<br />47<br />48<br />49<br />50<br />
        51<br />52<br />53<br />54<br />55<br />56<br />57<br />58<br />59<br />60<br />
      </p>

      <Footer />
    </>
  )
}

export default App