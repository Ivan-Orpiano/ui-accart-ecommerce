import { Link } from 'react-router-dom'

const promotions = [
  {
    id: 1,
    tag: 'Limited Offer',
    title: 'Up to 30% off Electronics',
    text: 'Upgrade your setup with our best tech deals.',
    style: 'promo-purple',
  },
  {
    id: 2,
    tag: 'Free Delivery',
    title: 'Fast shipping on every order',
    text: 'Enjoy free delivery on your first purchase.',
    style: 'promo-black',
  },
  {
    id: 3,
    tag: 'New Arrivals',
    title: 'Fresh styles in Fashion',
    text: 'Discover the newest pieces of the season.',
    style: 'promo-light',
  },
]

function Promotions() {
  return (
    <section id="deals" className="section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Special Offers</h2>
          <p className="section-subtitle">Deals worth a second look.</p>
        </div>

        <div className="row g-4">
          {promotions.map((promo) => (
            <div key={promo.id} className="col-md-4">
              <div className={`promo-card ${promo.style}`}>
                <div>
                  <span className="promo-tag">{promo.tag}</span>
                  <h3 className="promo-title">{promo.title}</h3>
                  <p className="promo-text">{promo.text}</p>
                </div>
                <Link to="/#categories" className="promo-link">
                  Shop now →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Promotions