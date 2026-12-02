import { useState } from 'react';
import { foodImage } from '../../data/foods';

export default function FoodCard({ food, quantity = 0, changeQuantity }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="card food-card h-100">
      <div className="food-photo">
        {imageFailed ? <div className="image-placeholder">{food.cuisine}<span>Made for your cravings</span></div> : <img src={foodImage(food.image)} alt={food.name} loading="lazy" onError={() => setImageFailed(true)} />}
        <span className="food-label">{food.label}</span>
        <span className="delivery-time">{food.time} min</span>
      </div>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 className="card-title">{food.name}</h3>
          <span className="rating" aria-label={`Rated ${food.rating} out of 5`}>{food.rating} <span aria-hidden="true">&#9733;</span></span>
        </div>
        <p className="restaurant-name">{food.restaurant}</p>
        <div className="d-flex align-items-center gap-2 food-meta"><span className={`diet-marker ${food.category}`} aria-label={food.category === 'veg' ? 'Vegetarian' : 'Non-vegetarian'} /><span>{food.cuisine}</span></div>
        <div className="card-bottom d-flex justify-content-between align-items-center">
          <span className="price">&#8377;{food.price}<small> for one</small></span>
          {quantity === 0 ? <button className="add-button" onClick={() => changeQuantity(food.id, 1)} aria-label={`Add ${food.name}`}>ADD <span aria-hidden="true">+</span></button> : (
            <div className="quantity-control" aria-label={`${food.name} quantity`}>
              <button onClick={() => changeQuantity(food.id, -1)} aria-label={`Remove one ${food.name}`}>-</button>
              <span aria-live="polite">{quantity}</span>
              <button onClick={() => changeQuantity(food.id, 1)} aria-label={`Add one ${food.name}`}>+</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
