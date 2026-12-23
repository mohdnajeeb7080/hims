import React from 'react';
import { isHosted } from '../api.js';
import { resetLocalData } from '../localApi.js';

export default function Footer(props) {
  const isPublic = props.mode === 'public';
  const year = new Date().getFullYear();

  function reset() {
    resetLocalData();
    window.location.reload();
  }

  return (
    <footer className="sitefooter" id="about">
      <div className="footgrid">
        <div className="footbrand">
          <div className="logo"><span className="plus">✚</span> HIMS</div>
          <p>HIMS keeps patients, appointments, reports, medicines and billing of a hospital in one place, with a separate screen for every role.</p>
          <a className="footgit" href="https://github.com/mohdnajeeb7080/hims" target="_blank" rel="noreferrer">Source code on GitHub</a>
        </div>

        <div>
          <h4>Quick links</h4>
          {isPublic && <a href="#top">Home</a>}
          {isPublic && <a href="#portals">Login</a>}
          {!isPublic && <button className="footlink" onClick={function () { props.onNavigate('dashboard'); }}>Home</button>}
          <a href="#about">About</a>
          {isHosted && <button className="footlink" onClick={reset}>Reset sample data</button>}
        </div>

        <div>
          <h4>Who can login</h4>
          <span>Hospital Admin</span>
          <span>Administration</span>
          <span>Doctor</span>
          <span>Medical Store</span>
          <span>Patient</span>
        </div>
      </div>

      <div className="footbottom">
        <span>© {year} HIMS - Hospital Information Management System. All rights reserved.</span>
        <span>Created by <b>MOHD NAJEEB</b></span>
      </div>
    </footer>
  );
}
