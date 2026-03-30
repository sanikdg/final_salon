import Hero from '../components/Hero'
import SignatureServices from '../components/SignatureServices'
import WhyChooseUs from '../components/WhyChooseUs'
import Gallery from '../components/Gallery'
import Team from '../components/Team'
import Location from '../components/Location'
import './Home.css'

const Home = () => {
  return (
    <div className="home">
      <Hero />
      <SignatureServices />
      <WhyChooseUs />
      <Gallery />
      <Team />
      <Location />
    </div>
  )
}

export default Home
