import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const code = exception?.code;

    if (code === 'P2002') {
      return res.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        message: 'Wannan bayani ya riga ya yi amfani da shi (duplicate record).',
        error: 'Conflict',
      });
    }
    if (code === 'P2025') {
      return res.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Ba a samu bayanin da ake nema ba.',
        error: 'Not Found',
      });
    }
    if (code === 'P2003') {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Bayanan da aka haɗa ba su da inganci (invalid reference).',
        error: 'Bad Request',
      });
    }

    const status = typeof exception?.getStatus === 'function' ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = typeof exception?.getResponse === 'function'
      ? exception.getResponse()
      : { statusCode: status, message: 'Internal server error' };
    return res.status(status).json(typeof payload === 'string' ? { statusCode: status, message: payload } : payload);
  }
}
