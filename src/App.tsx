// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import { Landing } from './pages/Landing';
// import { CreateVault } from './pages/CreateVault';
// // import { UnlockVault } from './pages/UnlockVault';
// import { Dashboard } from './pages/Dashboard';
// import { MyVault } from './pages/MyVault';
// import { Upload } from './pages/Upload';
// import { AuthLayout } from './layouts/AuthLayout';
// import { AppLayout } from './layouts/AppLayout';
// import { RequireVault } from './routes/RequireVault';
// import { VaultUnlockedRoute } from './routes/VaultUnlockedRoute';

// export default function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route element={<AuthLayout />}>
//           <Route path="/" element={<Landing />} />
//           <Route path="/create-vault" element={<CreateVault />} />

//           <Route element={<RequireVault />}>
//             {/* /unlock is the entry point; /lock is where auto-lock sends an already-known session */}
//             {/* <Route path="/unlock" element={<UnlockVault />} />
//             <Route path="/lock" element={<UnlockVault />} /> */}
//           </Route>
//         </Route>

//         <Route element={<RequireVault />}>
//           <Route element={<VaultUnlockedRoute />}>
//             <Route element={<AppLayout />}>
//               <Route path="/dashboard" element={<Dashboard />} />
//               <Route path="/vault" element={<MyVault />} />
//               <Route path="/upload" element={<Upload />} />
//             </Route>
//           </Route>
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }


import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { CreateVault } from './pages/CreateVault';

import { Dashboard } from './pages/Dashboard';
import { MyVault } from './pages/MyVault';
import { Upload } from './pages/Upload';

import { AuthLayout } from './layouts/AuthLayout';
import { AppLayout } from './layouts/AppLayout';

import { RequireVault } from './routes/RequireVault';
import { VaultUnlockedRoute } from './routes/VaultUnlockedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================================
            PUBLIC / AUTH ROUTES
        ========================================== */}

        <Route element={<AuthLayout />}>

          {/* Landing */}
          <Route
            path="/"
            element={<Landing />}
          />

          {/* Login */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* Register */}
          <Route
            path="/register"
            element={<Register />}
          />

          {/* Create Vault */}
          <Route
            path="/create-vault"
            element={<CreateVault />}
          />

        </Route>


        {/* =========================================
            PROTECTED ROUTES
        ========================================== */}

        <Route element={<RequireVault />}>

          <Route element={<VaultUnlockedRoute />}>

            <Route element={<AppLayout />}>

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              <Route
                path="/vault"
                element={<MyVault />}
              />

              <Route
                path="/upload"
                element={<Upload />}
              />

            </Route>

          </Route>

        </Route>


        {/* =========================================
            FALLBACK
        ========================================== */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}