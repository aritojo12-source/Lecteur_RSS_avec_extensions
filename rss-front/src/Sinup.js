import axios from "axios";
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "./interface.css";

function Sinup(){
    const [name,setName] = useState();
    const [email,setEmail] = useState();
    const [password,setPassword] = useState();

    const handleSubmit = (e) => {
        e.preventDefault()
        axios.post("http://localhost:4000/register", {name, email, password})
        .then(result =>console.log(result)).catch(err => console.log(err))
    }
    return (
    <>
    <div className="Parent">
        <h2>Sign up</h2>
        <form onSubmit={handleSubmit}>
            <div className="input-group">
                <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
                <input placeholder="name" name="name" type="text" onChange={(e) => setName(e.target.value)}/>
            </div>
            <div className="input-group">
                <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input placeholder="email" name="email" type="email" onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="input-group">
                <svg className="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input placeholder="password" name="password" type="password" onChange={(e) => setPassword(e.target.value)}/>
            </div>
            <button type="submit">Register</button>
        </form>
        <nav>
            <NavLink to="/login">Sign in</NavLink>
        </nav>
    </div>
    </>
    )
}

export default Sinup;