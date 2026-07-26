'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'

export type Product = {
  id: string
  name: string
  price: string
  smallPrice: string | null
  mediumPrice: string | null
  largePrice: string | null
  categoryid: string
  imageUrl: string | null
}

export type ProductSize = 'S' | 'M' | 'L'

const sizePrices: Record<ProductSize, 'smallPrice' | 'mediumPrice' | 'largePrice'> = {
  S: 'smallPrice',
  M: 'mediumPrice',
  L: 'largePrice',
}

function getAvailableSizes(product: Product) {
  const availableSizes = (Object.keys(sizePrices) as ProductSize[]).filter(
    (size) => Boolean(product[sizePrices[size]]),
  )

  return availableSizes.length > 0 ? availableSizes : (['M'] as ProductSize[])
}

function getProductPrice(product: Product, size: ProductSize) {
  return product[sizePrices[size]] || product.price
}

export default function ProductList({
  initialProducts = [],
  categories = [],
  onAddToCart,
}: Readonly<{
  initialProducts?: Product[]
  categories?: { id: string; name: string }[]
  onAddToCart?: (product: Product, quantity: number, size: ProductSize, price: string) => void
}>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSizes, setSelectedSizes] = useState<Record<number, ProductSize>>({})
  const [activeCategory, setActiveCategory] = useState<number | null>(categories[0]?.id || null)

  const products = initialProducts.filter((product) => {
    const matchesCategory = activeCategory ? product.categoryId === activeCategory : true
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Lists</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveCategory(null)}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-900"
          >
            All items
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700">
            <Search size={18} className="text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search for food"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300 w-48 placeholder:text-gray-500 dark:text-gray-400"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat.id
                ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border border-teal-200'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 lg:grid-cols-2 gap-6">
        {products.map((product) => {
          const availableSizes = getAvailableSizes(product)
          const selectedSize = selectedSizes[product.id] || availableSizes[0]
          const selectedPrice = getProductPrice(product, selectedSize)

          return (
            <div
              key={product.id}
              role="button"
              tabIndex={0}
              onClick={() => onAddToCart?.(product, 1, selectedSize, selectedPrice)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return

                event.preventDefault()
                onAddToCart?.(product, 1, selectedSize, selectedPrice)
              }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden text-left hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-500 transition-shadow cursor-pointer"
            >
              <div className="aspect-square bg-gray-200 dark:bg-gray-700 overflow-hidden">
                <img
                  src={product.imageUrl || '/spicy-shrimp-rice.png'}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                />
              </div>

              <div className="p-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{product.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">LKR {selectedPrice} / serving</p>
                <div className="mt-3 flex items-center gap-2">
                  {availableSizes.map((size) => {
                    const isSelected = selectedSize === size

                    return (
                      <span
                        key={size}
                        role="button"
                        tabIndex={0}
                        onClick={(event) => {
                          event.stopPropagation()
                          setSelectedSizes((currentSizes) => ({
                            ...currentSizes,
                            [product.id]: size,
                          }))
                        }}
                        onKeyDown={(event) => {
                          if (event.key !== 'Enter' && event.key !== ' ') return

                          event.preventDefault()
                          event.stopPropagation()
                          setSelectedSizes((currentSizes) => ({
                            ...currentSizes,
                            [product.id]: size,
                          }))
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:bg-gray-900'
                        }`}
                      >
                        {size}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
        {products.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            No items found.
          </div>
        )}
      </div>
    </div>
  )
}
