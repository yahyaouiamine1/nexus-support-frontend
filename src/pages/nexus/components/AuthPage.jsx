export default function AuthPage({
  authView,
  authError,
  authLoading,
  loginForm,
  registerForm,
  setAuthView,
  setLoginForm,
  setRegisterForm,
  handleLogin,
  handleRegister,
}) {
  return (
    <div className="ns-auth-page">
      <div className="ns-auth-card">
        <h1>Nexus Support</h1>
        <p>IT Ticket Management</p>

        {authView === "login" ? (
          <form onSubmit={handleLogin} className="ns-auth-form">
            <label>
              Email
              <input
                name="email"
                type="email"
                placeholder="Enter your email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((previous) => ({ ...previous, email: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                placeholder="********"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((previous) => ({ ...previous, password: event.target.value }))
                }
                required
              />
            </label>
            {authError && <p className="ns-error">{authError}</p>}
            <button type="submit" className="ns-btn ns-btn-primary">
              {authLoading ? "Signing in..." : "Sign In"}
            </button>
            <button type="button" className="ns-link-btn" onClick={() => setAuthView("register")}>
              Request Access
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="ns-auth-form">
            <label>
              Full Name
              <input
                value={registerForm.name}
                onChange={(event) => setRegisterForm((prev) => ({ ...prev, name: event.target.value }))}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Username
              <input
                value={registerForm.username}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, username: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, password: event.target.value }))
                }
                required
              />
            </label>
            {authError && <p className="ns-error">{authError}</p>}
            <div className="ns-row">
              <button type="button" className="ns-btn" onClick={() => setAuthView("login")}>
                Back
              </button>
              <button type="submit" className="ns-btn ns-btn-primary">
                Register
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
