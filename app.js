const { useState, useEffect, createContext, useContext } = React;

// --- PASTE YOUR FIREBASE CONFIG HERE ---
const firebaseConfig = {
  apiKey: "AIzaSyCqIBnL5eGm-mP98LZFomavXkcK-a9u_sM",
  authDomain: "libarary-21f85.firebaseapp.com",
  projectId: "libarary-21f85",
  storageBucket: "libarary-21f85.appspot.com",
  messagingSenderId: "754288749523",
  appId: "1:754288749523:web:a9e5d29315cb3b9a5add26",
  measurementId: "G-9VWJNXS3CB"
};
// --- END OF FIREBASE CONFIG ---

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Custom Hooks for data fetching
const useCollection = (collectionName, queryOptions) => {
    const [data, setData] = useState([]);
    useEffect(() => {
        let query = db.collection(collectionName);
        if (queryOptions) {
            query = query.where(queryOptions.field, queryOptions.op, queryOptions.value);
        }
        const unsubscribe = query.onSnapshot(snapshot => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setData(items);
        }, error => {
            console.error("Error fetching collection: ", error);
        });
        return () => unsubscribe();
    }, [collectionName, JSON.stringify(queryOptions)]);
    return data;
};

// Auth Context
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [memberInfo, setMemberInfo] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            setUser(user);
            if (user) {
                const memberRef = db.collection('members').where('email', '==', user.email);
                const memberSnapshot = await memberRef.get();
                if (!memberSnapshot.empty) {
                    const memberData = {id: memberSnapshot.docs[0].id, ...memberSnapshot.docs[0].data()};
                    setMemberInfo(memberData);
                    setIsAdmin(false);
                } else {
                    setMemberInfo(null);
                    setIsAdmin(true); 
                }
            } else {
                setMemberInfo(null);
                setIsAdmin(false);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const value = { user, memberInfo, isAdmin, loading };
    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

const useAuth = () => {
    return useContext(AuthContext);
};

// Main App Component
function App() {
    const [currentPage, setCurrentPage] = useState('home');
    const { user, isAdmin } = useAuth();
    
    const navigateTo = (page) => {
        setCurrentPage(page);
        window.scrollTo(0, 0);
    };

    const renderPage = () => {
        if (user) {
            if (isAdmin && currentPage.startsWith('admin')) {
                 return <AdminDashboard currentPage={currentPage} navigateTo={navigateTo} />;
            }
            if (!isAdmin && currentPage === 'my-account') {
                return <MyAccountPage navigateTo={navigateTo} />;
            }
        }
        
        switch (currentPage) {
            case 'home': return <HomePage navigateTo={navigateTo} />;
            case 'books': return <BooksPage />;
            case 'events': return <EventsPage />;
            case 'about': return <AboutPage />;
            case 'contact': return <ContactPage />;
            case 'login': return <LoginPage navigateTo={navigateTo} />;
            default: return <HomePage navigateTo={navigateTo} />;
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen font-sans text-gray-800">
            <Header navigateTo={navigateTo} currentPage={currentPage} />
            <main className="pt-16">{renderPage()}</main>
            <Footer navigateTo={navigateTo} />
        </div>
    );
}

const Header = ({ navigateTo, currentPage }) => {
    const { user, isAdmin } = useAuth();
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        auth.signOut();
        navigateTo('home');
    };

    const NavLink = ({ id, label, icon }) => (
        <a href={`#${id}`} onClick={(e) => { e.preventDefault(); navigateTo(id); setMobileMenuOpen(false); }}
           className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === id ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>
            <i className={`fas ${icon} mr-2`}></i> {label}
        </a>
    );

    return (
        <header className="bg-gray-800 shadow-lg fixed top-0 left-0 right-0 z-50">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <a href="#home" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="flex-shrink-0 text-white flex items-center space-x-2">
                        <i className="fas fa-book-open text-blue-400 text-2xl"></i>
                        <span className="font-bold text-xl">RBK Library</span>
                    </a>
                    <div className="hidden md:flex items-center space-x-4">
                        <NavLink id="home" label="Home" icon="fa-home" />
                        <NavLink id="books" label="Books" icon="fa-book" />
                        <NavLink id="events" label="Events" icon="fa-calendar-alt" />
                        {user && isAdmin && <NavLink id="admin" label="Admin" icon="fa-user-shield" />}
                        {user && !isAdmin && <NavLink id="my-account" label="My Account" icon="fa-user-circle" />}
                        <NavLink id="contact" label="Contact" icon="fa-envelope" />
                        {user ? (
                            <button onClick={handleLogout} className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-red-700">
                                <i className="fas fa-sign-out-alt mr-2"></i> Logout
                            </button>
                        ) : (
                            <NavLink id="login" label="Login" icon="fa-sign-in-alt" />
                        )}
                    </div>
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-400 hover:text-white p-2">
                            {isMobileMenuOpen ? <i className="fas fa-times text-xl"></i> : <i className="fas fa-bars text-xl"></i>}
                        </button>
                    </div>
                </div>
            </nav>
            {isMobileMenuOpen && (
                <div className="md:hidden bg-gray-800 px-2 pt-2 pb-3 space-y-1">
                    <NavLink id="home" label="Home" icon="fa-home" />
                    <NavLink id="books" label="Books" icon="fa-book" />
                    <NavLink id="events" label="Events" icon="fa-calendar-alt" />
                    {user && isAdmin && <NavLink id="admin" label="Admin" icon="fa-user-shield" />}
                    {user && !isAdmin && <NavLink id="my-account" label="My Account" icon="fa-user-circle" />}
                    <NavLink id="contact" label="Contact" icon="fa-envelope" />
                    {user ? (
                        <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="w-full text-left flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-red-700">
                            <i className="fas fa-sign-out-alt mr-2"></i> Logout
                        </button>
                    ) : (
                        <NavLink id="login" label="Login" icon="fa-sign-in-alt" />
                    )}
                </div>
            )}
        </header>
    );
};

const Footer = ({ navigateTo }) => (
  <footer className="bg-gray-800 text-white mt-12">
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">About Us</h3>
          <p className="text-gray-400">Your community hub for learning, discovery, and connection. Open to all.</p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
          <ul>
            <li><a href="#home" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="text-gray-400 hover:text-white transition-colors">Home</a></li>
            <li><a href="#books" onClick={(e) => { e.preventDefault(); navigateTo('books'); }} className="text-gray-400 hover:text-white transition-colors">Book Catalog</a></li>
            <li><a href="#events" onClick={(e) => { e.preventDefault(); navigateTo('events'); }} className="text-gray-400 hover:text-white transition-colors">Upcoming Events</a></li>
            <li>
                <a href="#contact" onClick={(e) => { e.preventDefault(); navigateTo('contact'); }} className="text-gray-400 hover:text-white transition-colors">Contact</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Contact</h3>
          <p className="text-gray-400">123 Library St,<br/>Bookville, BK 12345</p>
          <p className="text-gray-400">Email: contact@citylibrary.com</p>
          <p className="text-gray-400">Phone: (123) 456-7890</p>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
          <div className="flex space-x-4">
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-2xl"><i className="fab fa-facebook-f"></i></a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-2xl"><i className="fab fa-twitter"></i></a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-2xl"><i className="fab fa-instagram"></i></a>
          </div>
        </div>
      </div>
      <div className="mt-8 border-t border-gray-700 pt-4 text-center text-gray-500">
        <p>&copy; 2024 City Central Library. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// Page Components
const HomePage = ({ navigateTo }) => {
    const books = useCollection('books').slice(0, 5);
    const events = useCollection('events').slice(0, 3);
    return (
        <div className="animate-fade-in">
            <header className="relative h-[60vh] flex items-center justify-center text-white text-center px-4" style={{backgroundImage: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2070&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
              <div>
                <h1 className="text-4xl md:text-6xl font-bold mb-4">Welcome to Your World of Stories</h1>
                <p className="text-lg md:text-xl mb-8 max-w-3xl mx-auto">Discover new worlds, explore ancient histories, and ignite your imagination.</p>
                <button onClick={() => navigateTo('books')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105">Explore Our Collection</button>
              </div>
            </header>
            <section className="py-16 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl font-bold text-center mb-10">New Arrivals</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                  {books.map(book => (
                    <div key={book.id} className="text-center group">
                      <img src={book.cover || 'https://placehold.co/300x450/e2e8f0/4a5568?text=No+Cover'} alt={book.title} className="w-full h-auto rounded-lg shadow-lg mb-4 transform group-hover:scale-105 transition-transform" />
                      <h3 className="font-semibold">{book.title}</h3>
                      <p className="text-gray-600">{book.author}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
        </div>
    );
};

const BookCard = ({ book }) => {
    const statusColor = {
        'Available': 'bg-green-100 text-green-800',
        'Checked Out': 'bg-red-100 text-red-800',
    };
    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
            <img src={book.cover || 'https://placehold.co/300x450/e2e8f0/4a5568?text=No+Cover'} alt={book.title} className="w-full h-64 object-cover" />
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-bold mb-1">{book.title}</h3>
                <p className="text-gray-600 mb-2">{book.author}</p>
                <p className="text-sm text-gray-500 mb-4 flex-grow">{book.genre}</p>
                <span className={`text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full ${statusColor[book.status]}`}>{book.status}</span>
            </div>
        </div>
    );
};

const BooksPage = () => {
    const books = useCollection('books');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('All');

    const filteredBooks = books.filter(book => 
        (book.title.toLowerCase().includes(searchTerm.toLowerCase()) || book.author.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedGenre === 'All' || book.genre === selectedGenre)
    );

    const genres = ['All', ...new Set(books.map(b => b.genre).filter(Boolean))];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
            <h1 className="text-4xl font-bold text-center mb-4">Books & Catalog</h1>
            <div className="bg-white p-6 rounded-lg shadow-md mb-10 sticky top-16 z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative md:col-span-2">
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        <input type="text" placeholder="Search by title or author..." className="w-full p-3 pl-10 border border-gray-300 rounded-md" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                    <select className="w-full p-3 border border-gray-300 rounded-md" value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}>
                        {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                    </select>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {filteredBooks.map(book => <BookCard key={book.id} book={book} />)}
            </div>
        </div>
    );
};

const EventsPage = () => {
    const events = useCollection('events');
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
            <h1 className="text-4xl font-bold text-center mb-4">Upcoming Events</h1>
            <p className="text-lg text-gray-600 text-center mb-10 max-w-3xl mx-auto">Join our community for workshops, talks, book clubs, and more.</p>
            <div className="space-y-8">
                {events.map(event => (
                    <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden md:flex">
                        <div className="md:w-1/4 bg-blue-500 text-white flex flex-col justify-center items-center p-6 text-center">
                            <p className="text-5xl font-bold">{new Date(event.date).getDate()}</p>
                            <p className="text-xl">{new Date(event.date).toLocaleString('default', { month: 'short' })}</p>
                        </div>
                        <div className="p-6 md:w-3/4">
                            <h2 className="text-2xl font-bold mb-2">{event.title}</h2>
                            <p className="text-gray-600 mb-1"><i className="fas fa-clock mr-2"></i>{event.time}</p>
                            <p className="text-gray-600 mb-3"><i className="fas fa-map-marker-alt mr-2"></i>{event.location}</p>
                            <p className="mb-4">{event.description}</p>
                            <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">Register Now</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AboutPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
        <h1 className="text-4xl font-bold text-center mb-10">About City Central Library</h1>
        <div className="bg-white rounded-lg shadow-md p-8 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-4 text-gray-800">Our Mission</h2>
                    <p className="text-lg text-gray-700 mb-4">To provide a welcoming and inclusive space that empowers our community to learn, discover, create, and connect. We are dedicated to fostering a lifelong love of reading and learning for all ages.</p>
                </div>
                <img src="https://images.unsplash.com/photo-1548048026-5a1a941d93d3?q=80&w=1932&auto=format&fit=crop" alt="Library Interior" className="rounded-lg shadow-lg h-full w-full object-cover"/>
            </div>
        </div>
    </div>
);

const ContactPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
        <h1 className="text-4xl font-bold text-center mb-10">Get In Touch</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
                <div className="space-y-4 text-lg">
                    <p className="flex items-center"><i className="fas fa-envelope w-6 h-6 mr-3 text-blue-600"></i> contact@citylibrary.com</p>
                    <p className="flex items-center"><i className="fas fa-map-marker-alt w-6 h-6 mr-3 text-blue-600"></i> 123 Library St, Bookville, BK 12345</p>
                </div>
                <hr className="my-8"/>
                <h2 className="text-2xl font-bold mb-6">Opening Hours</h2>
                <ul className="space-y-2 text-lg">
                    <li className="flex justify-between"><span>Monday - Friday</span> <span>9:00 AM - 8:00 PM</span></li>
                    <li className="flex justify-between"><span>Saturday</span> <span>10:00 AM - 5:00 PM</span></li>
                    <li className="flex justify-between"><span>Sunday</span> <span>1:00 PM - 5:00 PM</span></li>
                </ul>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-6">Library Location</h2>
                <div className="mb-6">
                    <iframe 
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d703.8536781387971!2d76.64756916691216!3d8.863029402170351!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b05e37b207eec57%3A0xd3991dcfabde809a!2sPadanilam%20public%20library!5e1!3m2!1sen!2sin!4v1755116229628!5m2!1sen!2sin" 
                        className="w-full h-96" 
                        style={{border:0}} 
                        allowFullScreen="" 
                        loading="lazy" 
                        referrerPolicy="no-referrer-when-downgrade">
                    </iframe>
                </div>
            </div>
        </div>
    </div>
);

const MyAccountPage = ({ navigateTo }) => {
    const { memberInfo } = useAuth();
    const allBooks = useCollection('books');
    const memberLoans = useCollection('loans', { field: 'memberId', op: '==', value: memberInfo ? memberInfo.id : '' });

    const activeLoans = memberLoans.filter(loan => loan.status === 'out');
    const loanHistory = memberLoans.filter(loan => loan.status === 'returned');

    const getBookDetails = (bookId) => allBooks.find(b => b.id === bookId);

    const handleRenew = (loanId, currentDueDate) => {
        const newDueDate = new Date(currentDueDate);
        newDueDate.setDate(newDueDate.getDate() + 21);
        db.collection('loans').doc(loanId).update({ dueDate: newDueDate.toISOString() })
            .then(() => alert("Book renewed successfully!"))
            .catch(err => alert("Error renewing book: " + err.message));
    };

    if (!memberInfo) return <div className="text-center p-10">Loading member data...</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
            <h1 className="text-4xl font-bold mb-2">My Account</h1>
            <p className="text-xl text-gray-600 mb-8">Welcome back, {memberInfo.name}!</p>

            <div className="bg-white p-8 rounded-lg shadow-md mb-8">
                <h2 className="text-2xl font-bold mb-4">Books on Loan</h2>
                <div className="space-y-4">
                    {activeLoans.length > 0 ? activeLoans.map(loan => {
                        const book = getBookDetails(loan.bookId);
                        const dueDate = new Date(loan.dueDate);
                        const isOverdue = new Date() > dueDate;
                        return (
                            <div key={loan.id} className={`p-4 rounded-md flex justify-between items-center ${isOverdue ? 'bg-red-100 border-l-4 border-red-500' : 'bg-gray-100'}`}>
                                <div>
                                    <p className="font-bold">{book?.title || 'Unknown Book'}</p>
                                    <p className={`text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                                        Due: {dueDate.toLocaleDateString()} {isOverdue && "(Overdue)"}
                                    </p>
                                </div>
                                <button onClick={() => handleRenew(loan.id, loan.dueDate)} className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-1 px-3 rounded-md">Renew</button>
                            </div>
                        );
                    }) : <p>You have no books currently on loan.</p>}
                </div>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Borrowing History</h2>
                <ul className="space-y-2">
                    {loanHistory.length > 0 ? loanHistory.map(loan => {
                        const book = getBookDetails(loan.bookId);
                        return (
                            <li key={loan.id} className="border-b pb-2">
                                <p className="font-semibold">{book?.title || 'Unknown Book'}</p>
                                <p className="text-sm text-gray-500">Returned on: {new Date(loan.returnedDate).toLocaleDateString()}</p>
                            </li>
                        );
                    }) : <p>No borrowing history found.</p>}
                </ul>
            </div>
        </div>
    );
};


// Admin & Login Components
const LoginPage = ({ navigateTo }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        auth.signInWithEmailAndPassword(email, password)
            .then(async (userCredential) => {
                const user = userCredential.user;
                const memberRef = db.collection('members').where('email', '==', user.email);
                const memberSnapshot = await memberRef.get();
                if (!memberSnapshot.empty) {
                    navigateTo('my-account');
                } else {
                    navigateTo('admin');
                }
            })
            .catch(err => setError(err.message));
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-lg shadow-lg">
            <h1 className="text-3xl font-bold text-center mb-6">Login</h1>
            <form onSubmit={handleSubmit}>
                <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 mb-4 border rounded-md" required />
                <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 mb-4 border rounded-md" required />
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700">Login</button>
            </form>
             <p className="text-xs text-gray-500 mt-4 text-center">Note: Member accounts must be created by an administrator.</p>
        </div>
    );
};

const AdminDashboard = ({ currentPage, navigateTo }) => {
    const renderAdminPage = () => {
        switch(currentPage) {
            case 'admin-books': return <BookManagement />;
            case 'admin-members': return <MemberManagement />;
            case 'admin-loans': return <LoanManagement />;
            default: return <AdminHome />;
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
            <div className="md:flex">
                <aside className="md:w-1/4 lg:w-1/5 pr-8 mb-8 md:mb-0">
                    <h2 className="text-2xl font-bold mb-4">Admin Menu</h2>
                    <nav className="space-y-2">
                        <a href="#admin" onClick={e => {e.preventDefault(); navigateTo('admin')}} className={`block p-3 rounded-md ${currentPage === 'admin' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Dashboard</a>
                        <a href="#admin-books" onClick={e => {e.preventDefault(); navigateTo('admin-books')}} className={`block p-3 rounded-md ${currentPage === 'admin-books' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Manage Books</a>
                        <a href="#admin-members" onClick={e => {e.preventDefault(); navigateTo('admin-members')}} className={`block p-3 rounded-md ${currentPage === 'admin-members' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Manage Members</a>
                        <a href="#admin-loans" onClick={e => {e.preventDefault(); navigateTo('admin-loans')}} className={`block p-3 rounded-md ${currentPage === 'admin-loans' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Manage Loans</a>
                    </nav>
                </aside>
                <main className="md:w-3/4 lg:w-4/5">{renderAdminPage()}</main>
            </div>
        </div>
    );
};

const AdminHome = () => {
    const books = useCollection('books');
    const members = useCollection('members');
    const loans = useCollection('loans');
    return (
        <div className="bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-100 p-6 rounded-lg text-center">
                    <h2 className="text-xl font-semibold text-blue-800">Total Books</h2>
                    <p className="text-4xl font-bold text-blue-900">{books.length}</p>
                </div>
                <div className="bg-green-100 p-6 rounded-lg text-center">
                    <h2 className="text-xl font-semibold text-green-800">Total Members</h2>
                    <p className="text-4xl font-bold text-green-900">{members.length}</p>
                </div>
                <div className="bg-yellow-100 p-6 rounded-lg text-center">
                    <h2 className="text-xl font-semibold text-yellow-800">Books on Loan</h2>
                    <p className="text-4xl font-bold text-yellow-900">{loans.filter(l => l.status === 'out').length}</p>
                </div>
            </div>
        </div>
    );
};

const BookManagement = () => {
    const books = useCollection('books');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [isCheckoutModalOpen, setCheckoutModalOpen] = useState(false);
    const [bookToCheckout, setBookToCheckout] = useState(null);

    const handleSave = (bookData) => {
        if (editingBook) {
            db.collection('books').doc(editingBook.id).update(bookData);
        } else {
            db.collection('books').add({ ...bookData, status: 'Available' });
        }
        setModalOpen(false);
        setEditingBook(null);
    };

    const handleDelete = (id) => {
        if(window.confirm("Are you sure you want to delete this book?")) {
            db.collection('books').doc(id).delete();
        }
    };
    
    const openCheckoutModal = (book) => {
        setBookToCheckout(book);
        setCheckoutModalOpen(true);
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Books</h1>
                <button onClick={() => { setEditingBook(null); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center">
                    <i className="fas fa-plus-circle mr-2"></i> Add Book
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="bg-gray-100"><th className="p-3">Title</th><th className="p-3">Author</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
                    <tbody>
                        {books.map(book => (
                            <tr key={book.id} className="border-b">
                                <td className="p-3">{book.title}</td>
                                <td className="p-3">{book.author}</td>
                                <td className="p-3">{book.status}</td>
                                <td className="p-3 flex items-center space-x-2">
                                    {book.status === 'Available' && <button onClick={() => openCheckoutModal(book)} className="bg-green-500 text-white px-2 py-1 text-xs rounded hover:bg-green-600">Checkout</button>}
                                    <button onClick={() => { setEditingBook(book); setModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><i className="fas fa-edit"></i></button>
                                    <button onClick={() => handleDelete(book.id)} className="text-red-600 hover:text-red-800"><i className="fas fa-trash-alt"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <BookFormModal book={editingBook} onSave={handleSave} onClose={() => setModalOpen(false)} />}
            {isCheckoutModalOpen && <CheckoutModal book={bookToCheckout} onClose={() => setCheckoutModalOpen(false)} />}
        </div>
    );
};

const MemberManagement = () => {
    const members = useCollection('members');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);

    const handleSave = async (memberData, password) => {
        if (editingMember) {
            db.collection('members').doc(editingMember.id).update(memberData);
        } else {
            try {
                await auth.createUserWithEmailAndPassword(memberData.email, password);
                await db.collection('members').add(memberData);
                alert(`Member ${memberData.name} created successfully!`);
            } catch (error) {
                alert("Error creating member: " + error.message);
            }
        }
        setModalOpen(false);
        setEditingMember(null);
    };

    const handleDelete = (id) => {
        if(window.confirm("Are you sure you want to delete this member? This action cannot be undone.")) {
            // This only deletes the Firestore record. A full implementation would use a Cloud Function to delete the Auth user.
            db.collection('members').doc(id).delete();
        }
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Members</h1>
                <button onClick={() => { setEditingMember(null); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center">
                    <i className="fas fa-plus-circle mr-2"></i> Add Member
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="bg-gray-100"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Card Number</th><th className="p-3">Actions</th></tr></thead>
                    <tbody>
                        {members.map(member => (
                            <tr key={member.id} className="border-b">
                                <td className="p-3">{member.name}</td>
                                <td className="p-3">{member.email}</td>
                                <td className="p-3">{member.cardNumber}</td>
                                <td className="p-3 flex space-x-2">
                                    <button onClick={() => { setEditingMember(member); setModalOpen(true); }} className="text-blue-600 hover:text-blue-800"><i className="fas fa-edit"></i></button>
                                    <button onClick={() => handleDelete(member.id)} className="text-red-600 hover:text-red-800"><i className="fas fa-trash-alt"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <MemberFormModal member={editingMember} onSave={handleSave} onClose={() => setModalOpen(false)} />}
        </div>
    );
};

const LoanManagement = () => {
    const loans = useCollection('loans');
    const books = useCollection('books');
    const members = useCollection('members');

    const getBookTitle = (bookId) => books.find(b => b.id === bookId)?.title || 'Unknown Book';
    const getMemberName = (memberId) => members.find(m => m.id === memberId)?.name || 'Unknown Member';

    const handleCheckIn = (loan) => {
        if(window.confirm(`Check in "${getBookTitle(loan.bookId)}"?`)) {
            db.collection('loans').doc(loan.id).update({ status: 'returned', returnedDate: new Date().toISOString() });
            db.collection('books').doc(loan.bookId).update({ status: 'Available' });
        }
    };
    
    const activeLoans = loans.filter(l => l.status === 'out');

    return (
        <div className="bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-3xl font-bold mb-6">Active Loans</h1>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="bg-gray-100"><th className="p-3">Book Title</th><th className="p-3">Member Name</th><th className="p-3">Checkout Date</th><th className="p-3">Due Date</th><th className="p-3">Actions</th></tr></thead>
                    <tbody>
                        {activeLoans.map(loan => (
                            <tr key={loan.id} className="border-b">
                                <td className="p-3">{getBookTitle(loan.bookId)}</td>
                                <td className="p-3">{getMemberName(loan.memberId)}</td>
                                <td className="p-3">{new Date(loan.checkoutDate).toLocaleDateString()}</td>
                                <td className="p-3">{new Date(loan.dueDate).toLocaleDateString()}</td>
                                <td className="p-3">
                                    <button onClick={() => handleCheckIn(loan)} className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Check In</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const BookFormModal = ({ book, onSave, onClose }) => {
    const [formData, setFormData] = useState(book || { title: '', author: '', genre: '', cover: '' });
    const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = e => { e.preventDefault(); onSave(formData); };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{book ? 'Edit Book' : 'Add New Book'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <input name="title" value={formData.title} onChange={handleChange} placeholder="Title" className="w-full p-3 border rounded-md" required />
                        <input name="author" value={formData.author} onChange={handleChange} placeholder="Author" className="w-full p-3 border rounded-md" required />
                        <input name="genre" value={formData.genre} onChange={handleChange} placeholder="Genre" className="w-full p-3 border rounded-md" />
                        <input name="cover" value={formData.cover} onChange={handleChange} placeholder="Cover Image URL" className="w-full p-3 border rounded-md" />
                    </div>
                    <div className="flex justify-end space-x-4 mt-6">
                        <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md">Cancel</button>
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const MemberFormModal = ({ member, onSave, onClose }) => {
    const [formData, setFormData] = useState(member || { name: '', email: '', cardNumber: '' });
    const [password, setPassword] = useState('');
    const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = e => { 
        e.preventDefault(); 
        if (!member && !password) {
            alert("Password is required for new members.");
            return;
        }
        onSave(formData, password); 
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{member ? 'Edit Member' : 'Add New Member'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <input name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className="w-full p-3 border rounded-md" required />
                        <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email Address" className="w-full p-3 border rounded-md" required disabled={!!member} />
                        <input name="cardNumber" value={formData.cardNumber} onChange={handleChange} placeholder="Library Card Number" className="w-full p-3 border rounded-md" required />
                        {!member && (
                            <input name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Set Initial Password" className="w-full p-3 border rounded-md" required />
                        )}
                    </div>
                    <div className="flex justify-end space-x-4 mt-6">
                        <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md">Cancel</button>
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CheckoutModal = ({ book, onClose }) => {
    const members = useCollection('members');
    const [selectedMember, setSelectedMember] = useState('');

    const handleCheckout = () => {
        if (!selectedMember) {
            alert('Please select a member.');
            return;
        }
        const checkoutDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(checkoutDate.getDate() + 21); // Set due date 21 days from now

        db.collection('loans').add({
            bookId: book.id,
            memberId: selectedMember,
            checkoutDate: checkoutDate.toISOString(),
            dueDate: dueDate.toISOString(),
            status: 'out'
        });
        db.collection('books').doc(book.id).update({ status: 'Checked Out' });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-2">Checkout Book</h2>
                <p className="mb-6 text-gray-600">"{book.title}"</p>
                <div className="space-y-4">
                    <label htmlFor="memberSelect" className="block font-medium">Select Member:</label>
                    <select id="memberSelect" value={selectedMember} onChange={e => setSelectedMember(e.target.value)} className="w-full p-3 border rounded-md" required>
                        <option value="" disabled>-- Choose a member --</option>
                        {members.map(member => <option key={member.id} value={member.id}>{member.name} ({member.cardNumber})</option>)}
                    </select>
                </div>
                <div className="flex justify-end space-x-4 mt-6">
                    <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md">Cancel</button>
                    <button onClick={handleCheckout} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md">Confirm Checkout</button>
                </div>
            </div>
        </div>
    );
};


// Mount the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <AuthProvider>
        <App />
    </AuthProvider>
);
