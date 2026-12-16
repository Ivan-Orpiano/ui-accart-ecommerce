import { useDispatch } from 'react-redux'
import { categorySelected } from '../../store/slices/uiSlice.js'

// These names must match the "category" values in products.json exactly.
const categories = [
  { id: 1, name: 'Electronics', description: 'Gadgets, audio and smart devices' },
  { id: 2, name: 'Fashion', description: 'Clothing and footwear for everyday style' },
  { id: 3, name: 'Accessories', description: 'Bags, watches and finishing touches' },
  { id: 4, name: 'Home & Living', description: 'Decor and essentials for your space' },
  { id: 5, name: 'Beauty & Personal Care', description: 'Skincare and daily self-care' },
]

// Clicking a category card selects it in the ui slice and scrolls to the
// catalog (the href="#catalog" anchor does the scrolling; preventDefault
// stops the address change so the scroll-restore effect stays in control).
function Categories() {
  const dispatch = useDispatch()

  const handleClick = (event, categoryName) => {
    event.preventDefault() // we scroll in JavaScript instead of using the link
    dispatch(categorySelected(categoryName))
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="categories" className="section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Find exactly what you are looking for.</p>
        </div>

        <div className="row g-3">
          {categories.map((category) => (
            <div key={category.id} className="col-6 col-md-4 col-lg">
              <a
                href="#catalog"
                className="category-card"
                onClick={(event) => handleClick(event, category.name)}
              >
                <span className="category-icon">{category.name.charAt(0)}</span>
                <h3 className="category-name">{category.name}</h3>
                <p className="category-desc">{category.description}</p>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Categories
