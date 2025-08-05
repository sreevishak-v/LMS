const { useState, useEffect } = React;

// Mock Data - In a real application, this would come from a database API
const initialBooks = [
  { id: 1, title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', status: 'Available', cover: 'https://placehold.co/300x450/93c5fd/374151?text=The+Midnight\nLibrary' },
  { id: 2, title: 'Project Hail Mary', author: 'Andy Weir', genre: 'Sci-Fi', status: 'Checked Out', cover: 'https://placehold.co/300x450/fca5a5/374151?text=Project\nHail+Mary' },
  { id: 3, title: 'Klara and the Sun', author: 'Kazuo Ishiguro', genre: 'Sci-Fi', status: 'Available', cover: 'https://placehold.co/300x450/86efac/374151?text=Klara+and\nthe+Sun' },
  { id: 4, title: 'The Four Winds', author: 'Kristin Hannah', genre: 'Historical Fiction', status: 'On Hold', cover: 'https://placehold.co/300x450/fde047/374151?text=The+Four\nWinds' },
  { id: 5, title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', status: 'Available', cover: 'https://placehold.co/300x450/d8b4fe/374151?text=Dune' },
  { id: 6, title: '1984', author: 'George Orwell', genre: 'Dystopian', status: 'Available', cover: 'https://placehold.co/300x450/a5f3fc/374151?text=1984' },
  { id: 7, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Classic', status: 'Checked Out', cover: 'https://placehold.co/300x450/fecaca/374151?text=The+Great\nGatsby' },
  { id: 8, title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Classic', status: 'Available', cover: 'https://placehold.co/300x450/bbf7d0/374151?text=To+Kill+a\nMockingbird' },
];

const initialEvents = [
  { id: 1, title: 'Author Talk: Sarah Penner', date: '2024-08-15', time: '7:00 PM', location: 'Online / Virtual Event', description: 'Join us for a virtual talk with the bestselling author of "The Lost Apothecary". Q&A session to follow.' },
  { id: 2, title: 'Children\'s Story Time', date: '2024-09-05', time: '10:30 AM', location: 'Children\'s Section, Main Floor', description: 'A fun and interactive story time for kids aged 3-6. This week\'s theme: Animals! No registration required.' },
  { id: 3, title: 'Digital Literacy Workshop', date: '2024-09-20', time: '2:00 PM', location: 'Computer Lab, 2nd Floor', description: 'Learn the basics of computer use, internet safety, and email in this hands-on workshop for beginners.' },
];

// Main App Component
function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [books, setBooks] = useState(initialBooks);
  const [events, setEvents] = useState(initialEvents);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  // CRUD Handlers for Books
  const handleAddBook = (book) => {
    setBooks([...books, { ...book, id: Date.now() }]);
  };

  const handleUpdateBook = (updatedBook) => {
    setBooks(books.map(book => book.id === updatedBook.id ? updatedBook : book));
  };

  const handleDeleteBook = (id) => {
    setBooks(books.filter(book => book.id !== id));
  };

  // CRUD Handlers for Events
  const handleAddEvent = (event) => {
    setEvents([...events, { ...event, id: Date.now() }]);
  };
  
  const handleUpdateEvent = (updatedEvent) => {
    setEvents(events.map(event => event.id === updatedEvent.id ? updatedEvent : event));
  };

  const handleDeleteEvent = (id) => {
    setEvents(events.filter(event => event.id !== id));
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleAdminLogin = () => {
    const password = prompt("Enter admin password:");
    if (password === "admin123") { // Simple password check
      setIsAdmin(true);
      navigateTo('admin');
    } else {
      alert("Incorrect password.");
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    navigateTo('home');
  };

  const renderPage = () => {
    if (isAdmin && currentPage.startsWith('admin')) {
      return <AdminDashboard 
                currentPage={currentPage}
                navigateTo={navigateTo}
                books={books}
                events={events}
                onAddBook={handleAddBook}
                onUpdateBook={handleUpdateBook}
                onDeleteBook={handleDeleteBook}
                onAddEvent={handleAddEvent}
                onUpdateEvent={handleUpdateEvent}
                onDeleteEvent={handleDeleteEvent}
              />;
    }
    
    switch (currentPage) {
      case 'home':
        return <HomePage navigateTo={navigateTo} books={books.slice(0, 5)} events={events.slice(0, 3)} />;
      case 'books':
        return <BooksPage books={books} />;
      case 'events':
        return <EventsPage events={events} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      default:
        return <HomePage navigateTo={navigateTo} books={books.slice(0, 5)} events={events.slice(0, 3)} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800">
      <Header 
        navigateTo={navigateTo} 
        currentPage={currentPage} 
        isAdmin={isAdmin}
        onAdminLogin={handleAdminLogin}
        onAdminLogout={handleAdminLogout}
        isMobileMenuOpen={isMobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
      <main className="pt-16">
        {renderPage()}
      </main>
      <Footer navigateTo={navigateTo} />
    </div>
  );
}

// Sub-Components

const Header = ({ navigateTo, currentPage, isAdmin, onAdminLogin, onAdminLogout, isMobileMenuOpen, setMobileMenuOpen }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: 'fa-home' },
    { id: 'books', label: 'Books & Catalog', icon: 'fa-book' },
    { id: 'events', label: 'Events', icon: 'fa-calendar-alt' },
    { id: 'about', label: 'About', icon: 'fa-info-circle' },
    { id: 'contact', label: 'Contact', icon: 'fa-envelope' },
  ];

  const NavLink = ({ id, label, icon }) => (
    <a
      href={`#${id}`}
      onClick={(e) => { e.preventDefault(); navigateTo(id); }}
      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        currentPage === id
          ? 'bg-blue-600 text-white'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`}
    >
      <i className={`fas ${icon} mr-2 h-5 w-5`}></i>
      {label}
    </a>
  );

  return (
    <header className="bg-gray-800 shadow-lg fixed top-0 left-0 right-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <a href="#home" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="flex-shrink-0 text-white flex items-center space-x-2">
              <i className="fas fa-book-open text-blue-400 text-2xl"></i>
              <span className="font-bold text-xl">City Library</span>
            </a>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map(item => <NavLink key={item.id} {...item} />)}
              {isAdmin ? (
                <button onClick={onAdminLogout} className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-red-700 hover:text-white transition-colors">
                  <i className="fas fa-sign-out-alt mr-2 h-5 w-5"></i> Logout
                </button>
              ) : (
                <button onClick={onAdminLogin} className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-green-700 hover:text-white transition-colors">
                  <i className="fas fa-user-shield mr-2 h-5 w-5"></i> Admin Login
                </button>
              )}
            </div>
          </div>
          <div className="md:hidden -mr-2 flex">
            <button
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="bg-gray-800 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
            >
              {isMobileMenuOpen ? <i className="fas fa-times h-6 w-6"></i> : <i className="fas fa-bars h-6 w-6"></i>}
            </button>
          </div>
        </div>
      </nav>
      {isMobileMenuOpen && (
        <div className="md:hidden bg-gray-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map(item => <NavLink key={item.id} {...item} />)}
            {isAdmin ? (
                <button onClick={onAdminLogout} className="w-full text-left flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-red-700 hover:text-white transition-colors">
                  <i className="fas fa-sign-out-alt mr-2 h-5 w-5"></i> Logout
                </button>
              ) : (
                <button onClick={onAdminLogin} className="w-full text-left flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-green-700 hover:text-white transition-colors">
                  <i className="fas fa-user-shield mr-2 h-5 w-5"></i> Admin Login
                </button>
              )}
          </div>
        </div>
      )}
    </header>
  );
};

const Footer = ({ navigateTo }) => (
  <footer className="bg-gray-800 text-white">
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
const HomePage = ({ navigateTo, books, events }) => (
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
              <img src={book.cover} alt={book.title} className="w-full h-auto rounded-lg shadow-lg mb-4 transform group-hover:scale-105 transition-transform" />
              <h3 className="font-semibold">{book.title}</h3>
              <p className="text-gray-600">{book.author}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center mb-10">Upcoming Events</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map(event => (
            <div key={event.id} className="bg-white rounded-lg shadow-lg overflow-hidden p-6">
              <p className="text-blue-600 font-semibold mb-1">{new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <h3 className="text-xl font-bold mb-2">{event.title}</h3>
              <p className="text-gray-600 mb-4">{event.description.substring(0, 100)}...</p>
              <button onClick={() => navigateTo('events')} className="text-blue-600 hover:underline font-semibold">Learn More &rarr;</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

const BookCard = ({ book }) => {
  const statusColor = {
    'Available': 'bg-green-100 text-green-800',
    'Checked Out': 'bg-red-100 text-red-800',
    'On Hold': 'bg-yellow-100 text-yellow-800',
  };
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <img src={book.cover} alt={book.title} className="w-full h-64 object-cover" />
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold mb-1">{book.title}</h3>
        <p className="text-gray-600 mb-2">{book.author}</p>
        <p className="text-sm text-gray-500 mb-4 flex-grow">{book.genre}</p>
        <span className={`text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full ${statusColor[book.status]}`}>{book.status}</span>
      </div>
    </div>
  );
};

const BooksPage = ({ books }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const filteredBooks = books.filter(book => 
    (book.title.toLowerCase().includes(searchTerm.toLowerCase()) || book.author.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (selectedGenre === 'All' || book.genre === selectedGenre)
  );

  const genres = ['All', ...new Set(books.map(b => b.genre))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      <h1 className="text-4xl font-bold text-center mb-4">Books & Catalog</h1>
      <p className="text-lg text-gray-600 text-center mb-10 max-w-3xl mx-auto">Search our extensive collection of books, e-books, audiobooks, and more.</p>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-10 sticky top-16 z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input 
              type="text" 
              placeholder="Search by title or author..." 
              className="w-full p-3 pl-10 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
          >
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

const EventsPage = ({ events }) => (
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

const AboutPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
        <h1 className="text-4xl font-bold text-center mb-10">About City Central Library</h1>
        <div className="bg-white rounded-lg shadow-md p-8 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-4 text-gray-800">Our Mission</h2>
                    <p className="text-lg text-gray-700 mb-4">To provide a welcoming and inclusive space that empowers our community to learn, discover, create, and connect. We are dedicated to fostering a lifelong love of reading and learning for all ages.</p>
                    <p className="text-lg text-gray-700">We strive to be more than just a place for books; we aim to be the heart of our community, offering resources and programs that enrich lives.</p>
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
                <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>
                <form>
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-gray-700 font-medium mb-2">Your Name</label>
                        <input type="text" id="name" className="w-full p-3 border border-gray-300 rounded-md"/>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-gray-700 font-medium mb-2">Your Email</label>
                        <input type="email" id="email" className="w-full p-3 border border-gray-300 rounded-md"/>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="message" className="block text-gray-700 font-medium mb-2">Message</label>
                        <textarea id="message" rows="5" className="w-full p-3 border border-gray-300 rounded-md"></textarea>
                    </div>
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-md">Send Message</button>
                </form>
            </div>
        </div>
    </div>
);


// Admin Components
const AdminDashboard = ({ currentPage, navigateTo, ...props }) => {
  const renderAdminPage = () => {
    switch(currentPage) {
      case 'admin-books':
        return <BookManagement {...props} />;
      case 'admin-events':
        return <EventManagement {...props} />;
      default: // 'admin'
        return <AdminHome {...props} />;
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
            <a href="#admin-events" onClick={e => {e.preventDefault(); navigateTo('admin-events')}} className={`block p-3 rounded-md ${currentPage === 'admin-events' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Manage Events</a>
          </nav>
        </aside>
        <main className="md:w-3/4 lg:w-4/5">
          {renderAdminPage()}
        </main>
      </div>
    </div>
  );
};

const AdminHome = ({ books, events }) => (
  <div className="bg-white p-8 rounded-lg shadow-md">
    <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-blue-100 p-6 rounded-lg">
        <h2 className="text-xl font-semibold text-blue-800">Total Books</h2>
        <p className="text-4xl font-bold text-blue-900">{books.length}</p>
      </div>
      <div className="bg-green-100 p-6 rounded-lg">
        <h2 className="text-xl font-semibold text-green-800">Total Events</h2>
        <p className="text-4xl font-bold text-green-900">{events.length}</p>
      </div>
    </div>
  </div>
);

const BookManagement = ({ books, onAddBook, onUpdateBook, onDeleteBook }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const handleOpenModal = (book = null) => {
    setEditingBook(book);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingBook(null);
    setModalOpen(false);
  };

  const handleSaveBook = (book) => {
    if (editingBook) {
      onUpdateBook(book);
    } else {
      onAddBook(book);
    }
    handleCloseModal();
  };
  
  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Manage Books</h1>
        <button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center">
          <i className="fas fa-plus-circle mr-2 h-5 w-5"></i> Add Book
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3">Title</th>
              <th className="p-3">Author</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.id} className="border-b">
                <td className="p-3">{book.title}</td>
                <td className="p-3">{book.author}</td>
                <td className="p-3">{book.status}</td>
                <td className="p-3 flex space-x-2">
                  <button onClick={() => handleOpenModal(book)} className="text-blue-600 hover:text-blue-800"><i className="fas fa-edit h-5 w-5"></i></button>
                  <button onClick={() => onDeleteBook(book.id)} className="text-red-600 hover:text-red-800"><i className="fas fa-trash-alt h-5 w-5"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isModalOpen && <BookFormModal book={editingBook} onSave={handleSaveBook} onClose={handleCloseModal} />}
    </div>
  );
};

const BookFormModal = ({ book, onSave, onClose }) => {
  const [formData, setFormData] = useState(
    book || { title: '', author: '', genre: '', status: 'Available', cover: '' }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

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
            <select name="status" value={formData.status} onChange={handleChange} className="w-full p-3 border rounded-md">
              <option>Available</option>
              <option>Checked Out</option>
              <option>On Hold</option>
            </select>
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

const EventManagement = ({ events, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const handleOpenModal = (event = null) => {
        setEditingEvent(event);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingEvent(null);
        setModalOpen(false);
    };

    const handleSaveEvent = (event) => {
        if (editingEvent) {
            onUpdateEvent(event);
        } else {
            onAddEvent(event);
        }
        handleCloseModal();
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Events</h1>
                <button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center">
                    <i className="fas fa-plus-circle mr-2 h-5 w-5"></i> Add Event
                </button>
            </div>
            <div className="space-y-4">
                {events.map(event => (
                    <div key={event.id} className="border p-4 rounded-md flex justify-between items-start">
                        <div>
                            <h3 className="font-bold">{event.title}</h3>
                            <p className="text-sm text-gray-600">{event.date} at {event.time}</p>
                            <p className="text-sm text-gray-500">{event.location}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => handleOpenModal(event)} className="text-blue-600 hover:text-blue-800"><i className="fas fa-edit h-5 w-5"></i></button>
                            <button onClick={() => onDeleteEvent(event.id)} className="text-red-600 hover:text-red-800"><i className="fas fa-trash-alt h-5 w-5"></i></button>
                        </div>
                    </div>
                ))}
            </div>
            {isModalOpen && <EventFormModal event={editingEvent} onSave={handleSaveEvent} onClose={handleCloseModal} />}
        </div>
    );
};

const EventFormModal = ({ event, onSave, onClose }) => {
    const [formData, setFormData] = useState(
        event || { title: '', date: '', time: '', location: '', description: '' }
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">{event ? 'Edit Event' : 'Add New Event'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <input name="title" value={formData.title} onChange={handleChange} placeholder="Event Title" className="w-full p-3 border rounded-md" required />
                        <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-3 border rounded-md" required />
                        <input name="time" value={formData.time} onChange={handleChange} placeholder="Time (e.g., 7:00 PM)" className="w-full p-3 border rounded-md" required />
                        <input name="location" value={formData.location} onChange={handleChange} placeholder="Location" className="w-full p-3 border rounded-md" />
                        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="w-full p-3 border rounded-md" rows="4"></textarea>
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

// Mount the app to the root div
ReactDOM.render(<App />, document.getElementById('root'));
