RESTAURANTS = [
    {"id": "r1", "name": "The Burger Theory", "cuisine": "Burgers", "rating": 4.6, "minutes": 25, "price_for_two": 500, "image": "photo-1568901346375-23c9450c58cd", "offer": "Fresh off the grill", "description": "Smash burgers, crispy sides, and a little extra sauce.", "vegetarian": False},
    {"id": "r2", "name": "Napoli & Co.", "cuisine": "Pizza", "rating": 4.8, "minutes": 30, "price_for_two": 800, "image": "photo-1513104890138-7c749659a591", "offer": "Wood-fired favourites", "description": "Slow-fermented dough. Big Italian energy.", "vegetarian": False},
    {"id": "r3", "name": "Biryani Social", "cuisine": "Biryani", "rating": 4.7, "minutes": 20, "price_for_two": 600, "image": "photo-1633945274405-b6c8069047b0", "offer": "A neighbourhood favourite", "description": "Fragrant dum biryani and comforting Indian classics.", "vegetarian": False},
    {"id": "r4", "name": "Green Table", "cuisine": "Healthy", "rating": 4.5, "minutes": 20, "price_for_two": 550, "image": "photo-1512621776951-a57141f2eefd", "offer": "100% vegetarian kitchen", "description": "Colourful bowls, fresh greens, and feel-good lunches.", "vegetarian": True},
    {"id": "r5", "name": "Maki House", "cuisine": "Asian", "rating": 4.9, "minutes": 35, "price_for_two": 1000, "image": "photo-1579871494447-9811cf80d66c", "offer": "Roll into something good", "description": "Hand-rolled sushi and Asian-inspired comfort food.", "vegetarian": False},
    {"id": "r6", "name": "Sugar, Please", "cuisine": "Desserts", "rating": 4.6, "minutes": 15, "price_for_two": 400, "image": "photo-1563805042-7684c019e1cb", "offer": "Save room for the sweet stuff", "description": "Small-batch ice cream and treats worth sharing.", "vegetarian": True},
]

DISHES = [
    {"id": "d1", "restaurant_id": "r1", "name": "Classic Smash Burger", "price": 24900, "veg": False, "description": "Grilled chicken, cheddar, lettuce, and house sauce.", "popular": True},
    {"id": "d2", "restaurant_id": "r1", "name": "Garden Burger", "price": 21900, "veg": True, "description": "Crispy vegetable patty, pickles, and smoky mayo.", "popular": False},
    {"id": "d3", "restaurant_id": "r1", "name": "Loaded Fries", "price": 14900, "veg": True, "description": "Golden fries with cheese sauce and spring onions.", "popular": True},
    {"id": "d4", "restaurant_id": "r2", "name": "Margherita Pizza", "price": 32900, "veg": True, "description": "Tomato, fresh mozzarella, basil. A 10-inch classic.", "popular": True},
    {"id": "d5", "restaurant_id": "r2", "name": "Chicken Pepper Pizza", "price": 42900, "veg": False, "description": "Roast chicken, bell peppers, and melted mozzarella.", "popular": True},
    {"id": "d6", "restaurant_id": "r2", "name": "Garlic Bread", "price": 15900, "veg": True, "description": "Toasted bread with garlic butter and herbs.", "popular": False},
    {"id": "d7", "restaurant_id": "r3", "name": "Hyderabadi Chicken Biryani", "price": 28900, "veg": False, "description": "Dum-cooked basmati rice, chicken, and warming spices.", "popular": True},
    {"id": "d8", "restaurant_id": "r3", "name": "Paneer Dum Biryani", "price": 24900, "veg": True, "description": "Spiced paneer and fragrant rice, served with raita.", "popular": True},
    {"id": "d9", "restaurant_id": "r3", "name": "Dal Tadka & Rice", "price": 17900, "veg": True, "description": "Yellow lentils tempered with cumin and garlic.", "popular": False},
    {"id": "d10", "restaurant_id": "r4", "name": "Rainbow Quinoa Bowl", "price": 25900, "veg": True, "description": "Quinoa, roasted vegetables, chickpeas, and tahini.", "popular": True},
    {"id": "d11", "restaurant_id": "r4", "name": "Garden Salad", "price": 19900, "veg": True, "description": "Crisp greens, cucumber, tomato, and lemon dressing.", "popular": False},
    {"id": "d12", "restaurant_id": "r4", "name": "Paneer Protein Bowl", "price": 27900, "veg": True, "description": "Grilled paneer, brown rice, greens, and mint dressing.", "popular": True},
    {"id": "d13", "restaurant_id": "r5", "name": "Salmon Maki", "price": 44900, "veg": False, "description": "Eight rolls with salmon, cucumber, and sushi rice.", "popular": True},
    {"id": "d14", "restaurant_id": "r5", "name": "Avocado Maki", "price": 34900, "veg": True, "description": "Eight rolls of avocado, cucumber, and sesame.", "popular": False},
    {"id": "d15", "restaurant_id": "r5", "name": "Vegetable Noodles", "price": 23900, "veg": True, "description": "Wok-tossed noodles with crunchy seasonal vegetables.", "popular": True},
    {"id": "d16", "restaurant_id": "r6", "name": "Chocolate Ice Cream", "price": 12900, "veg": True, "description": "Two scoops of rich small-batch chocolate ice cream.", "popular": True},
    {"id": "d17", "restaurant_id": "r6", "name": "Vanilla Sundae", "price": 16900, "veg": True, "description": "Vanilla ice cream, chocolate sauce, and sprinkles.", "popular": True},
    {"id": "d18", "restaurant_id": "r6", "name": "Strawberry Ice Cream", "price": 13900, "veg": True, "description": "Two scoops with a bright strawberry swirl.", "popular": False},
]

for dish in DISHES:
    dish["image"] = next(restaurant["image"] for restaurant in RESTAURANTS if restaurant["id"] == dish["restaurant_id"])
    dish["available"] = True