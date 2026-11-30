# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

## 1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)? </t>

= Imperatively UI requires to write step-by-step instruction on how to manually seach and change DOM elements to achieve result. Meanwhile, Declarative UI(React) lets user simply describe what the interface looks like on the current state and figure out DOM updates behind the scene.

## 2. Why must a component name start with a capital letter?

= To distinguish between native HTML elements and custom JavaScript components. If a tag starts with a lowercase letter, React will identify as a standard HTML tag. Meanwhile, if it starts with capital letter, React will knows custom variablle with that name.

## 3. What does a fragment <>...</> do, and why not just use a <div>?

 = A fragment allows you to group and return multiple child elements without adding an extra, unnecessary wrapper node to the act DOM. A <div> can create invalid HTML struct where a fragment keeps DOM tree clean and semantic.

## 4. Name one benefit of splitting the UI into small components.

= Easy to maintain the code and easy to refer since each components hold specific responsibility.

# Week 6 reflection

## 1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page.Name the functions in your own code that run, and say why you never call setOrders yourself.

= When I click "Place order", the handlePlaceOrder function in CartPage.jsx runs, which calls placeOrders() from my services layer to write the order documents to Firestore using a batch. Once the write succeeds, clearCart() empties the local cart and navigate('/orders') redirects me to the orders page. I never call setOrders myself because the useMyOrders hook uses an onSnapshot listener that automatically detects the new document in the cloud and updates the state for me in real-time.

## 2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?

= orders is a top-level collection so I can easily query all orders for a specific student across different vendors using a simple where('studentUid', '==', uid) query. I copy vendorName, item.name, and item.price directly into the order document to create a permanent historical snapshot; this ensures that if the vendor changes their menu names or raises prices later, my past order records remain accurate and unchanged.

## 3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.

= My personal feature (category filtering) uses data stored in the category field of documents inside the vendors/{vendorId}/menu/{itemId} subcollection. The line of code that reads and filters this data is inside subscribeToMenu in src/services/vendors.js: query(ref, where("category", "==", category)) .
