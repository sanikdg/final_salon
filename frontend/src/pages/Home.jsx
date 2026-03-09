import Hero from '../components/Hero'
import Gallery from '../components/Gallery'
import Team from '../components/Team'
import Location from '../components/Location'
import './Home.css'

const Home = () => {
  return (
    <div className="home">
      <Hero />
      <Gallery />
      <Team />
      <Location />
    </div>
  )
}

export default Home
