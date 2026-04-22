import axios from "axios";
import React, { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import "./interface.css";
//import "./style.css";

function Login(){
    const [email,setEmail] = useState();
    const [password,setPassword] = useState();
    const navigate = useNavigate()

    const handleSubmit = (e) => {
        e.preventDefault()
        axios.post("http://localhost:4000/login", {email, password})
        .then(result =>{
        console.log(result)
        if(result.data === "Success"){
            localStorage.setItem("user", email)
            navigate("/home")
            }
        })
        .catch(err => console.log(err))
    }
    return (
    <>
    <div className="Parent">
        {/* Nouvelle section pour Flux RSS */}
        <div className="flux-rss-header">
            <svg className="rss-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 11a9 9 0 0 1 9 9"/>
                <path d="M4 4a16 16 0 0 1 16 16"/>
                <circle cx="5" cy="19" r="1"/>
            </svg>
            <span className="flux-rss-title">Flux RSS</span>
        </div>
        
        <h2>Sign in</h2>
        <form onSubmit={handleSubmit} className="formulaire">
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
            <button type="submit">Login</button>
        </form>
        <div className="pied">
            <p>If you do not have an account, please</p>
            <nav>
                <NavLink to="/sinup">register</NavLink>
            </nav>
        </div>

    </div>
    </>
    )
}

export default Login;