import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import e3itLogo from './assets/e3it.svg'
import './App.css'
import { Text, Pressable } from 'react-native-web'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div className="sticky top-0 z-50 w-screen h-32 bg-white border-cyan-500 border-b-[5px]">
        <img src={e3itLogo} className="base h-20 mt-6 mx-6" alt="E3IT logo" />
        <div className="flex justify-end">
          <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl align-right -translate-y-15 [@media(max-aspect-ratio:3/4)]:-translate-y-25 -translate-x-60 [@media(max-aspect-ratio:3/4)]:-translate-x-0 text-right">
            Home
          </a>
          <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl align-right -translate-y-15 [@media(max-aspect-ratio:3/4)]:-translate-y-8 -translate-x-40 [@media(max-aspect-ratio:3/4)]:-translate-x-20 text-right">
            History
          </a>
          <div className="hover:text-cyan-500 text-3xl align-right -translate-y-15 -translate-x-10 text-right">☰</div>
        </div>
      </div>

      <Title>This is a title component</Title>

      <Pressable disabled={false} onPress={() => alert('Pressed!')} style={{ backgroundColor: 'gray', padding: 12 }}>
        <Text className="text-white font-bold bg-black">Pressable</Text>
      </Pressable>

      <p className="text-red-500">
        1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9<br />10<br />11<br />12<br />13<br />14<br />15<br />16<br />17<br />18<br />19<br />20<br />
      </p>
      <p className="text-green-500">
        1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9<br />10<br />11<br />12<br />13<br />14<br />15<br />16<br />17<br />18<br />19<br />20<br />
      </p>
      <p className="text-blue-500">
        1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9<br />10<br />11<br />12<br />13<br />14<br />15<br />16<br />17<br />18<br />19<br />20<br />
      </p>

      <div className="border-cyan-500 border-t-[5px]">
        Copyright<br />
        Last Updated: 10/10/2026<br />
        Version: v0.0.1<br />
        <div className="flex justify-center">
          <img src={e3itLogo} className="h-20" alt="E3IT logo" />
        </div>
      </div>
    </>

    /*
    <>
        <section id="center">
          <div className="hero">
            <img src={heroImg} className="base" width="170" height="179" alt="" />
            <img src={reactLogo} className="framework" alt="React logo" />
            <img src={viteLogo} className="vite" alt="Vite logo" />
          </div>
          <div>
            <h1>Get started</h1>
            <p>
              Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
            </p>
          </div>
          <button
            type="button"
            className="counter"
            onClick={() => setCount((count) => count + 1)}
          >
            Count is {count}
          </button>
        </section>

        <div className="ticks"></div>

        <section id="next-steps">
          <div id="docs">
            <svg className="icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#documentation-icon"></use>
            </svg>
            <h2>Documentation</h2>
            <p>Your questions, answered</p>
            <ul>
              <li>
                <a href="https://vite.dev/" target="_blank">
                  <img className="logo" src={viteLogo} alt="" />
                  Explore Vite
                </a>
              </li>
              <li>
                <a href="https://react.dev/" target="_blank">
                  <img className="button-icon" src={reactLogo} alt="" />
                  Learn more
                </a>
              </li>
            </ul>
          </div>
          <div id="social">
            <svg className="icon" role="presentation" aria-hidden="true">
              <use href="/icons.svg#social-icon"></use>
            </svg>
            <h2>Connect with us</h2>
            <p>Join the Vite community</p>
            <ul>
              <li>
                <a href="https://github.com/vitejs/vite" target="_blank">
                  <svg
                    className="button-icon"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#github-icon"></use>
                  </svg>
                  GitHub
                </a>
              </li>
              <li>
                <a href="https://chat.vite.dev/" target="_blank">
                  <svg
                    className="button-icon"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#discord-icon"></use>
                  </svg>
                  Discord
                </a>
              </li>
              <li>
                <a href="https://x.com/vite_js" target="_blank">
                  <svg
                    className="button-icon"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#x-icon"></use>
                  </svg>
                  X.com
                </a>
              </li>
              <li>
                <a href="https://bsky.app/profile/vite.dev" target="_blank">
                  <svg
                    className="button-icon"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#bluesky-icon"></use>
                  </svg>
                  Bluesky
                </a>
              </li>
            </ul>
          </div>
        </section>

        <div className="ticks"></div>
        <section id="spacer"></section>
      </>
      */
  )
}

function Title({ children }) {
  return <h1 className="title-style">{children}</h1>;
}

export default App
