import React, { useState, useEffect } from 'react';
import './Main_BookAppoinments.css';
import BookAppoinment from './BookAppoinment';

function Main_BookAppoinments() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem('patientId');
    //  const userId = "4171"
    console.log(userId)
    if (userId) {
      fetch(`http://localhost:3001/patients_details/${userId}`)
        .then(res => res.json())
        .then(user => {
          // Remove password and normalize field names
          const { password, ...safeUser } = user;
          console.log(safeUser  )
          
          // Normalize field names from old format if needed
          const normalizedUser = {
            ...safeUser,
            firstName: safeUser.firstName || '',
            lastName: safeUser.lastName || '',
            phone: safeUser.phone || '',
            d0b:safeUser.dob || ''
          };
          
          setLoggedInUser(normalizedUser); 
        })
        .catch(err => setError('Failed to load user data'));
    }
  }, []);


  return (
    <div className="Main_BookAppoinments">
      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}
      {loggedInUser ? (
        <BookAppoinment user={loggedInUser} />
      ) : (
        <div className="no-user">
          <p>Please log in first to book an appointment.</p>
        </div>
      )}
    </div>
  );
}

export default Main_BookAppoinments;