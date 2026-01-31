import { useEffect, useState } from "react";
import api from "./api";

function App() {
  // auth
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState("");

  // gig creation
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [gigMessage, setGigMessage] = useState("");

  // gigs & bids
  const [gigs, setGigs] = useState([]);
  const [bids, setBids] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/api/auth/login", {
        email,
        password,
      });
      console.log("LOGIN SUCCESS 👉", res.data);
      setLoggedIn(true);
      setMessage("Login successful");
      fetchGigs();
    } catch (err) {
      console.log("LOGIN ERROR 👉", err.response?.data);
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  // FETCH GIGS
  const fetchGigs = async () => {
    try {
      const res = await api.get("/api/gigs");
      setGigs(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // CREATE GIG
  const handleCreateGig = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/gigs", { title, description, budget });
      setGigMessage("Gig created successfully 🎉");
      setTitle("");
      setDescription("");
      setBudget("");
      fetchGigs();
    } catch {
      setGigMessage("Failed to create gig");
    }
  };

  // FETCH BIDS
  const fetchBids = async (gigId) => {
  console.log("CLICKED GIG ID 👉", gigId);
  const res = await api.get(`/api/bids/${gigId}`);
  console.log("BIDS RESPONSE 👉", res.data);
  setBids(res.data);
};


  // HIRE FREELANCER
  const handleHire = async (bidId) => {
    await api.post(`/api/bids/hire/${bidId}`);
    setStatusMsg("Freelancer hired successfully 🎉");
    setBids([]);
    fetchGigs();
  };

  useEffect(() => {
    fetchGigs();
  }, []);

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>GigFlow</h1>

      {!loggedIn ? (
        <>
          <h2>Login</h2>
          <form onSubmit={handleLogin}>
            <input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <br /><br />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <br /><br />
            <button type="submit">Login</button>
          </form>
          <p>{message}</p>
        </>
      ) : (
        <>
          <h2>Create Gig</h2>
          <form onSubmit={handleCreateGig}>
            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <br /><br />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <br /><br />
            <input
              type="number"
              placeholder="Budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
            <br /><br />
            <button type="submit">Create Gig</button>
          </form>

          <p>{gigMessage}</p>

          <hr />

          <h2>Available Gigs</h2>

          {gigs.map((gig) => (
            <div
              key={gig._id}
              style={{
                border: "1px solid #ccc",
                padding: "10px",
                marginBottom: "15px",
              }}
            >
              <h3>{gig.title}</h3>
              <p>{gig.description}</p>
              <p><b>Budget:</b> {gig.budget}</p>

              <button onClick={() => fetchBids(gig._id)}>
                View Bids
              </button>
            </div>
          ))}

          <hr />

          {bids.length > 0 && (
            <>
              <h2>Bids</h2>
              {bids.map((bid) => (
                <div key={bid._id} style={{ marginBottom: "10px" }}>
                  <p><b>Amount:</b> {bid.amount}</p>
                  <p><b>Message:</b> {bid.message}</p>
                  <button onClick={() => handleHire(bid._id)}>
                    Hire
                  </button>
                </div>
              ))}
            </>
          )}

          <p>{statusMsg}</p>
        </>
      )}
    </div>
  );
}

export default App;
