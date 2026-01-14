/**
 * 支票路由
 */

import { Router } from 'express';
import { checkController } from '../controllers/checkController';

const router = Router();

router.get('/', checkController.getChecks);                    // GET /api/checks
router.get('/maturity', checkController.getMaturityChecks);    // GET /api/checks/maturity
router.get('/:id', checkController.getCheckById);              // GET /api/checks/:id
router.post('/', checkController.createCheck);                  // POST /api/checks
router.post('/receive', checkController.receiveCheck);          // POST /api/checks/receive
router.put('/:id', checkController.updateCheck);               // PUT /api/checks/:id
router.delete('/:id', checkController.deleteCheck);            // DELETE /api/checks/:id

export default router;



