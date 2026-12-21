const logo = import.meta.env.BASE_URL + 'rizwan-logo-pixel.png'

export default function ProfilePicture({ className }) {
  return <div className={'profile-picture ' + className}>
    <img src={logo} width="1280" height="1229" alt="Rizwan’s pixelated profile picture"/>
    <img className="hero-glitch" src={logo} width="1280" height="1229" alt="" aria-hidden="true"/>
  </div>
}
