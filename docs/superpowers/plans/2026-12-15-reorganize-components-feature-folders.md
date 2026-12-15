# Reorganize React Components into Feature-Based Folders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the flat `src/components` directory into a clean, organized, feature-based architecture by creating dedicated folders for each feature and grouping related components together.

**Architecture:** Analyze component dependencies and relationships, create feature-based folders (cart, checkout, products, promotions, layout, categories, shared), move components to their appropriate folders, and update all import paths throughout the project.

**Tech Stack:** React 18, Vite, JavaScript (ESM), Bootstrap 5

**Spec:** Task description in user message (pasted_content id="89e8")

## Global Constraints

- Do not remove existing components or features
- Do not modify unrelated functions or business logic
- Do not redesign the existing UI
- Do not change the behavior of existing components
- Preserve existing CSS, styling, hooks, and component functionality
- Avoid unnecessary code refactoring
- Each folder should represent a specific feature or responsibility
- Shared/reusable components go in a shared folder

## Review Focus

1. **Import path resolution** — All relative imports must resolve correctly after moving files
2. **Circular dependencies** — Ensure no circular imports are introduced by the reorganization
3. **Shared component usage** — FormField and QuantitySelector are used across features, must be in shared
4. **App.jsx integration** — All imports in App.jsx must be updated to new paths
5. **Build verification** — Project must build and run without errors after reorganization

---

### Task 1: Create Feature-Based Folder Structure

**Files:**
- Create: `src/components/cart/`
- Create: `src/components/checkout/`
- Create: `src/components/products/`
- Create: `src/components/promotions/`
- Create: `src/components/layout/`
- Create: `src/components/categories/`
- Create: `src/components/shared/`

**Interfaces:**
- Produces: Empty folder structure ready for component migration

- [ ] **Step 1.1: Create all feature folders**

```bash
mkdir -p src/components/cart src/components/checkout src/components/products src/components/promotions src/components/layout src/components/categories src/components/shared
```

- [ ] **Step 1.2: Verify folders created**

```bash
ls -la src/components/
```

---

### Task 2: Move Cart Feature Components

**Files:**
- Move: `src/components/CartPage.jsx` → `src/components/cart/CartPage.jsx`
- Move: `src/components/CartItem.jsx` → `src/components/cart/CartItem.jsx`
- Move: `src/components/QuantitySelector.jsx` → `src/components/shared/QuantitySelector.jsx` (shared component)

**Interfaces:**
- Consumes: Folder structure from Task 1
- Produces: Cart components in cart folder, QuantitySelector in shared

- [ ] **Step 2.1: Move CartPage.jsx to cart folder**

```bash
mv src/components/CartPage.jsx src/components/cart/CartPage.jsx
```

- [ ] **Step 2.2: Move CartItem.jsx to cart folder**

```bash
mv src/components/CartItem.jsx src/components/cart/CartItem.jsx
```

- [ ] **Step 2.3: Move QuantitySelector.jsx to shared folder**

```bash
mv src/components/QuantitySelector.jsx src/components/shared/QuantitySelector.jsx
```

- [ ] **Step 2.4: Update CartItem.jsx imports**

```javascript
// In src/components/cart/CartItem.jsx
// Change: import QuantitySelector from './QuantitySelector.jsx'
// To:     import QuantitySelector from '../shared/QuantitySelector.jsx'
```

- [ ] **Step 2.5: Update CartPage.jsx imports**

```javascript
// In src/components/cart/CartPage.jsx
// Change: import CartItem from './CartItem.jsx'
// To:     import CartItem from './CartItem.jsx' (same folder, no change needed)
```

- [ ] **Step 2.6: Verify cart feature components**

```bash
cat src/components/cart/CartPage.jsx
cat src/components/cart/CartItem.jsx
```

---

### Task 3: Move Checkout Feature Components

**Files:**
- Move: `src/components/CheckoutPage.jsx` → `src/components/checkout/CheckoutPage.jsx`
- Move: `src/components/OrderConfirmation.jsx` → `src/components/checkout/OrderConfirmation.jsx`
- Note: FormField.jsx stays in shared (used by CheckoutPage)

**Interfaces:**
- Consumes: Folder structure from Task 1, shared/FormField.jsx
- Produces: Checkout components in checkout folder

- [ ] **Step 3.1: Move CheckoutPage.jsx to checkout folder**

```bash
mv src/components/CheckoutPage.jsx src/components/checkout/CheckoutPage.jsx
```

- [ ] **Step 3.2: Move OrderConfirmation.jsx to checkout folder**

```bash
mv src/components/OrderConfirmation.jsx src/components/checkout/OrderConfirmation.jsx
```

- [ ] **Step 3.3: Update CheckoutPage.jsx imports**

```javascript
// In src/components/checkout/CheckoutPage.jsx
// Change: import FormField from './FormField.jsx'
// To:     import FormField from '../shared/FormField.jsx'
```

- [ ] **Step 3.4: Verify checkout feature components**

```bash
cat src/components/checkout/CheckoutPage.jsx
cat src/components/checkout/OrderConfirmation.jsx
```

---

### Task 4: Move Products Feature Components

**Files:**
- Move: `src/components/ProductCatalog.jsx` → `src/components/products/ProductCatalog.jsx`
- Move: `src/components/ProductCard.jsx` → `src/components/products/ProductCard.jsx`
- Move: `src/components/ProductDetails.jsx` → `src/components/products/ProductDetails.jsx`
- Move: `src/components/ProductSection.jsx` → `src/components/products/ProductSection.jsx`

**Interfaces:**
- Consumes: Folder structure from Task 1, shared/QuantitySelector.jsx
- Produces: Products components in products folder

- [ ] **Step 4.1: Move ProductCatalog.jsx to products folder**

```bash
mv src/components/ProductCatalog.jsx src/components/products/ProductCatalog.jsx
```

- [ ] **Step 4.2: Move ProductCard.jsx to products folder**

```bash
mv src/components/ProductCard.jsx src/components/products/ProductCard.jsx
```

- [ ] **Step 4.3: Move ProductDetails.jsx to products folder**

```bash
mv src/components/ProductDetails.jsx src/components/products/ProductDetails.jsx
```

- [ ] **Step 4.4: Move ProductSection.jsx to products folder**

```bash
mv src/components/ProductSection.jsx src/components/products/ProductSection.jsx
```

- [ ] **Step 4.5: Update ProductDetails.jsx imports**

```javascript
// In src/components/products/ProductDetails.jsx
// Change: import QuantitySelector from './QuantitySelector.jsx'
// To:     import QuantitySelector from '../shared/QuantitySelector.jsx'
```

- [ ] **Step 4.6: Update ProductCatalog.jsx imports**

```javascript
// In src/components/products/ProductCatalog.jsx
// Change: import ProductCard from './ProductCard.jsx'
// To:     import ProductCard from './ProductCard.jsx' (same folder, no change needed)
```

- [ ] **Step 4.7: Update ProductSection.jsx imports**

```javascript
// In src/components/products/ProductSection.jsx
// Change: import ProductCard from './ProductCard.jsx'
// To:     import ProductCard from './ProductCard.jsx' (same folder, no change needed)
```

- [ ] **Step 4.8: Verify products feature components**

```bash
cat src/components/products/ProductCatalog.jsx
cat src/components/products/ProductCard.jsx
cat src/components/products/ProductDetails.jsx
cat src/components/products/ProductSection.jsx
```

---

### Task 5: Move Promotions Feature Components

**Files:**
- Move: `src/components/Promotions.jsx` → `src/components/promotions/Promotions.jsx`
- Move: `src/components/PromoCarousel.jsx` → `src/components/promotions/PromoCarousel.jsx`

**Interfaces:**
- Consumes: Folder structure from Task 1
- Produces: Promotions components in promotions folder

- [ ] **Step 5.1: Move Promotions.jsx to promotions folder**

```bash
mv src/components/Promotions.jsx src/components/promotions/Promotions.jsx
```

- [ ] **Step 5.2: Move PromoCarousel.jsx to promotions folder**

```bash
mv src/components/PromoCarousel.jsx src/components/promotions/PromoCarousel.jsx
```

- [ ] **Step 5.3: Verify promotions feature components**

```bash
cat src/components/promotions/Promotions.jsx
cat src/components/promotions/PromoCarousel.jsx
```

---

### Task 6: Move Layout Feature Components

**Files:**
- Move: `src/components/Navbar.jsx` → `src/components/layout/Navbar.jsx`
- Move: `src/components/Footer.jsx` → `src/components/layout/Footer.jsx`
- Move: `src/components/Hero.jsx` → `src/components/layout/Hero.jsx`

**Interfaces:**
- Consumes: Folder structure from Task 1
- Produces: Layout components in layout folder

- [ ] **Step 6.1: Move Navbar.jsx to layout folder**

```bash
mv src/components/Navbar.jsx src/components/layout/Navbar.jsx
```

- [ ] **Step 6.2: Move Footer.jsx to layout folder**

```bash
mv src/components/Footer.jsx src/components/layout/Footer.jsx
```

- [ ] **Step 6.3: Move Hero.jsx to layout folder**

```bash
mv src/components/Hero.jsx src/components/layout/Hero.jsx
```

- [ ] **Step 6.4: Verify layout feature components**

```bash
cat src/components/layout/Navbar.jsx
cat src/components/layout/Footer.jsx
cat src/components/layout/Hero.jsx
```

---

### Task 7: Move Categories Feature Component

**Files:**
- Move: `src/components/Categories.jsx` → `src/components/categories/Categories.jsx`

**Interfaces:**
- Consumes: Folder structure from Task 1
- Produces: Categories component in categories folder

- [ ] **Step 7.1: Move Categories.jsx to categories folder**

```bash
mv src/components/Categories.jsx src/components/categories/Categories.jsx
```

- [ ] **Step 7.2: Verify categories feature component**

```bash
cat src/components/categories/Categories.jsx
```

---

### Task 8: Move Shared Components

**Files:**
- Move: `src/components/FormField.jsx` → `src/components/shared/FormField.jsx`
- Move: `src/components/Toast.jsx` → `src/components/shared/Toast.jsx`
- Note: QuantitySelector.jsx already moved in Task 2

**Interfaces:**
- Consumes: Folder structure from Task 1
- Produces: Shared components in shared folder

- [ ] **Step 8.1: Move FormField.jsx to shared folder**

```bash
mv src/components/FormField.jsx src/components/shared/FormField.jsx
```

- [ ] **Step 8.2: Move Toast.jsx to shared folder**

```bash
mv src/components/Toast.jsx src/components/shared/Toast.jsx
```

- [ ] **Step 8.3: Verify shared components**

```bash
cat src/components/shared/FormField.jsx
cat src/components/shared/Toast.jsx
cat src/components/shared/QuantitySelector.jsx
```

---

### Task 9: Update App.jsx Import Paths

**Files:**
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: All moved components from Tasks 2-8
- Produces: Updated App.jsx with correct import paths

- [ ] **Step 9.1: Update all imports in App.jsx**

```javascript
// In src/App.jsx - Update all component imports:

// Layout components
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import Hero from './components/layout/Hero.jsx'

// Promotions
import PromoCarousel from './components/promotions/PromoCarousel.jsx'
import Promotions from './components/promotions/Promotions.jsx'

// Categories
import Categories from './components/categories/Categories.jsx'

// Products
import ProductCatalog from './components/products/ProductCatalog.jsx'
import ProductSection from './components/products/ProductSection.jsx'
import ProductDetails from './components/products/ProductDetails.jsx'

// Cart
import CartPage from './components/cart/CartPage.jsx'

// Checkout
import CheckoutPage from './components/checkout/CheckoutPage.jsx'
import OrderConfirmation from './components/checkout/OrderConfirmation.jsx'

// Shared
import Toast from './components/shared/Toast.jsx'
```

- [ ] **Step 9.2: Verify App.jsx imports**

```bash
cat src/App.jsx
```

---

### Task 10: Verify and Test the Reorganization

**Files:**
- Test: All component files
- Test: Build and run the project

**Interfaces:**
- Consumes: All previous tasks
- Produces: Verified working project

- [ ] **Step 10.1: Check for any remaining imports in component files that need updating**

```bash
# Search for any imports still using old paths
grep -r "from './components/" src/
grep -r "from '../components/" src/
```

- [ ] **Step 10.2: Run the development server to test**

```bash
npm run dev
```

- [ ] **Step 10.3: Build the project to verify no errors**

```bash
npm run build
```

- [ ] **Step 10.4: Verify all features work in browser**
- Home page loads with Hero, PromoCarousel, Categories, ProductCatalog, Promotions, ProductSections
- Product details page works
- Cart page works with CartItem and QuantitySelector
- Checkout page works with FormField
- Order confirmation works
- Toast notifications appear
- Navbar and Footer work

---

### Task 11: Clean Up and Final Verification

**Files:**
- Verify: No leftover files in src/components/ root

**Interfaces:**
- Consumes: All previous tasks
- Produces: Clean feature-based structure

- [ ] **Step 11.1: Verify src/components/ root only contains folders**

```bash
ls -la src/components/
```

Expected:
```
cart/
checkout/
products/
promotions/
layout/
categories/
shared/
```

- [ ] **Step 11.2: Final build verification**

```bash
npm run build
```

- [ ] **Step 11.3: Commit changes**

```bash
git add -A
git commit -m "refactor: reorganize components into feature-based folders

- Create feature folders: cart, checkout, products, promotions, layout, categories, shared
- Move components to appropriate feature folders
- Update all import paths in App.jsx and component files
- Shared components (FormField, QuantitySelector, Toast) placed in shared folder
- All functionality preserved, no behavior changes"
```

---

## Plan Summary

This plan reorganizes the flat `src/components` directory into a feature-based architecture with 7 folders:

1. **cart/** - CartPage, CartItem
2. **checkout/** - CheckoutPage, OrderConfirmation
3. **products/** - ProductCatalog, ProductCard, ProductDetails, ProductSection
4. **promotions/** - Promotions, PromoCarousel
5. **layout/** - Navbar, Footer, Hero
6. **categories/** - Categories
7. **shared/** - FormField, QuantitySelector, Toast (reusable across features)

Key design decisions:
- QuantitySelector is used by both CartItem (cart feature) and ProductDetails (products feature) → placed in shared
- FormField is used by CheckoutPage (checkout feature) → placed in shared
- Toast is used by App.jsx → placed in shared
- All imports updated to reflect new paths
- No component logic modified, only file locations and import paths