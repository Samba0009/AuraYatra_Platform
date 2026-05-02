import { useState, useEffect } from 'react'

function App() {
  // 1. New Authentication States
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [isLoginView, setIsLoginView] = useState(true)
  const [authData, setAuthData] = useState({ username: '', password: '' })

  // Standard States
  const [view, setView] = useState('explore')
  const [destinations, setDestinations] = useState([])
  const [myBookings, setMyBookings] = useState([])
  const [selectedDest, setSelectedDest] = useState(null)
  const [bookingData, setBookingData] = useState({ user_name: '', travel_date: '' })

  // Fetch Destinations (Open to public)
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/destinations/')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setDestinations(data) })
  }, [])

  // Fetch Bookings (Protected by Token!)
  useEffect(() => {
    if (view === 'bookings' && token) {
      fetch('http://127.0.0.1:8000/api/my-bookings/', {
        headers: { 'Authorization': `Token ${token}` } // Showing the VIP wristband
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setMyBookings(data)
        else setMyBookings([]) // Prevents the crash!
      })
    }
  }, [view, token])

  // Handle Login & Register
  const handleAuth = async (e) => {
    e.preventDefault()
    const url = isLoginView ? 'http://127.0.0.1:8000/api/login/' : 'http://127.0.0.1:8000/api/register/'
    
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authData)
    })
    const data = await res.json()
    
    if (res.ok) {
      setToken(data.token)
      localStorage.setItem('token', data.token) // Saves token in browser
      setView('explore')
    } else {
      alert("Error: " + JSON.stringify(data))
    }
  }

  // Handle Logout
  const handleLogout = () => {
    setToken(null)
    localStorage.removeItem('token')
  }

  // Handle Booking (Protected)
  const handleBooking = async (e) => {
    e.preventDefault();
    const payload = {
      destination: selectedDest.id,
      user_name: bookingData.user_name,
      travel_date: bookingData.travel_date,
      total_cost: selectedDest.price_per_day
      // We removed "user: 1" because Django handles it automatically now!
    };

    const res = await fetch('http://127.0.0.1:8000/api/bookings/', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}` // Show wristband to book
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert("Success! Trip Booked.");
      setSelectedDest(null);
      setView('bookings');
    } else {
      const err = await res.json();
      alert("Error: " + JSON.stringify(err));
    }
  };

  // Handle Canceling a Trip (Protected)
  const handleCancelBooking = async (bookingId) => {
    // 1. Ask for confirmation so they don't click it by accident
    if (!window.confirm("Are you sure you want to cancel this trip?")) return;

    // 2. Send the DELETE request to Django
    const res = await fetch(`http://127.0.0.1:8000/api/bookings/${bookingId}/`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Token ${token}` // Show the VIP wristband
      }
    });

    // 3. Update the UI if successful
    if (res.ok) {
      // This instantly removes the canceled trip from the screen without refreshing
      setMyBookings(myBookings.filter(book => book.id !== bookingId));
    } else {
      alert("Error: Could not cancel the trip.");
    }
  };

  myBookings.map(book => (
                <div key={book.id} className="p-6 bg-slate-800/50 border border-slate-700 rounded-2xl flex justify-between items-center hover:border-slate-600 transition-colors">
                  
                  {/* Left Side: Trip Details */}
                  <div>
                    <h3 className="text-lg font-bold">Trip to {book.destination_name}</h3>
                    <p className="text-slate-400 text-sm">Traveler: {book.user_name} | Date: {book.travel_date}</p>
                  </div>

                  {/* Right Side: Price & Cancel Button (Now safely wrapped!) */}
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-emerald-400 font-bold">Paid: ₹{book.total_cost}</p>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Confirmed</span>
                    </div>
                    
                    <button 
                      onClick={() => handleCancelBooking(book.id)} 
                      className="px-3 py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg font-bold text-sm transition-colors border border-rose-500/30">
                      Cancel
                    </button>
                  </div>

                </div>
              ))
              
              {/* This flex container keeps them side-by-side with a gap */}
<div className="flex items-center gap-4 text-right">
  <div>
    <p className="text-emerald-400 font-bold">Paid: ₹{book.total_cost}</p>
    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Confirmed</span>
  </div>
  
  <button 
    onClick={() => handleCancelBooking(book.id)} 
    className="px-3 py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg font-bold text-sm transition-colors border border-rose-500/30">
    Cancel
  </button>
</div>
  // --- UI: IF NOT LOGGED IN ---
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form onSubmit={handleAuth} className="bg-slate-800 p-8 rounded-3xl max-w-md w-full border border-slate-700">
          <h2 className="text-3xl font-bold text-cyan-400 mb-6 text-center">
            {isLoginView ? 'Welcome Back' : 'Create Account'}
          </h2>
          <input type="text" placeholder="Username" required className="w-full p-3 mb-4 bg-slate-900 rounded-xl border border-slate-700 text-white" onChange={e => setAuthData({...authData, username: e.target.value})} />
          <input type="password" placeholder="Password" required className="w-full p-3 mb-6 bg-slate-900 rounded-xl border border-slate-700 text-white" onChange={e => setAuthData({...authData, password: e.target.value})} />
          
          <button type="submit" className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold text-white transition-colors">
            {isLoginView ? 'Login' : 'Sign Up'}
          </button>
          
          <p className="text-slate-400 text-center mt-6 text-sm cursor-pointer hover:text-cyan-400" onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </p>
        </form>
      </div>
    )
  }

  // --- UI: IF LOGGED IN ---
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 sticky top-0 z-10">
        <h1 className="text-2xl font-black text-cyan-400">AuraYatra</h1>
        <div className="flex gap-6 items-center">
          <button onClick={() => setView('explore')} className={`font-bold ${view === 'explore' ? 'text-cyan-400' : 'text-slate-400'}`}>Explore</button>
          <button onClick={() => setView('bookings')} className={`font-bold ${view === 'bookings' ? 'text-cyan-400' : 'text-slate-400'}`}>My Bookings</button>
          <button onClick={handleLogout} className="text-sm font-bold text-rose-400 border border-rose-400/30 px-4 py-2 rounded-lg hover:bg-rose-400/10 transition-colors">Logout</button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-8">
        {view === 'explore' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {destinations.map(dest => (
              <div key={dest.id} className="bg-slate-800 rounded-3xl overflow-hidden border border-slate-700">
                <img src={dest.image_url} className="h-48 w-full object-cover" alt={dest.name} />
                <div className="p-6">
                  <h2 className="text-xl font-bold">{dest.name}</h2>
                  <p className="text-emerald-400 mt-2 font-bold">₹{dest.price_per_day}/day</p>
                  <button onClick={() => setSelectedDest(dest)} className="mt-4 w-full py-2 bg-cyan-600 rounded-xl font-bold">Book Now</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-3xl font-bold mb-8 text-cyan-400">Your Journey History</h2>
            {myBookings.length === 0 ? <p className="text-slate-500">No bookings found.</p> : (
              myBookings.map(book => (
                <div key={book.id} className="p-6 bg-slate-800/50 border border-slate-700 rounded-2xl flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold">Trip to {book.destination_name}</h3>
                    <p className="text-slate-400 text-sm">Traveler: {book.user_name} | Date: {book.travel_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-emerald-400 font-bold">Paid: ₹{book.total_cost}</p>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Confirmed</span>
                    <button onClick={() => handleCancelBooking(book.id)} className="mt-2 text-rose-400 hover:text-rose-300 text-sm font-bold">
                      Cancel Trip
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedDest && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleBooking} className="bg-slate-800 p-8 rounded-3xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Book {selectedDest.name}</h2>
            <input type="text" placeholder="Traveler Name" required className="w-full p-3 mb-4 bg-slate-900 rounded-xl border border-slate-700" onChange={e => setBookingData({...bookingData, user_name: e.target.value})} />
            <input type="date" required className="w-full p-3 mb-6 bg-slate-900 rounded-xl border border-slate-700" onChange={e => setBookingData({...bookingData, travel_date: e.target.value})} />
            <div className="flex gap-4">
              <button type="submit" className="flex-1 py-3 bg-emerald-600 rounded-xl font-bold">Confirm</button>
              <button type="button" onClick={() => setSelectedDest(null)} className="flex-1 py-3 bg-slate-700 rounded-xl font-bold">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App