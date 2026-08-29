// import { userRepository } from '../db/userRepository';
// import { vaultRepository } from '../db/vaultRepository';
// import {
//   createPasswordVerifier,
// } from '../crypto/auth';

// export class LoginError extends Error {
//   constructor(message = 'Invalid email, phone, or password.') {
//     super(message);

//     this.name = 'LoginError';
//   }
// }

// export const authService = {
//   async login(identifier: string, password: string) {
//     const user = await userRepository.findByIdentifier(identifier);

//     if (!user) {
//       throw new LoginError();
//     }

//     const passwordVerifier =
//       await createPasswordVerifier(
//         password,
//         user.passwordSalt
//       );

//     if (passwordVerifier !== user.passwordVerifier) {
//       throw new LoginError();
//     }

//     const vault = await vaultRepository.getByUserId(user.id);

//     if (!vault) {
//       throw new LoginError('Vault not found.');
//     }

//     return {
//       user,
//       vault,
//     };
//   },
// };

import { userRepository } from '../db/userRepository';
import { vaultRepository } from '../db/vaultRepository';

import {
  createPasswordVerifier,
  deriveSessionKey,
} from '../crypto/auth';


export class LoginError extends Error {
  constructor(
    message =
      'Invalid email, phone, or password.'
  ) {
    super(message);

    this.name =
      'LoginError';
  }
}


export const authService = {

  async login(
    identifier: string,
    password: string
  ) {

    /*
     * Find user.
     */
    const user =
      await userRepository
        .findByIdentifier(
          identifier
        );


    if (!user) {
      throw new LoginError();
    }


    /*
     * Verify password.
     */
    const passwordVerifier =
      await createPasswordVerifier(
        password,
        user.passwordSalt
      );


    if (
      passwordVerifier !==
      user.passwordVerifier
    ) {
      throw new LoginError();
    }


    /*
     * Find vault.
     */
    const vault =
      await vaultRepository
        .getByUserId(
          user.id
        );


    if (!vault) {
      throw new LoginError(
        'Vault not found.'
      );
    }


    /*
     * Create the session encryption key.
     *
     * The same password + passwordSalt
     * produces the same AES key.
     */
    const sessionKey =
      await deriveSessionKey(
        password,
        user.passwordSalt
      );


    return {
      user,
      vault,
      sessionKey,
    };

  },

};