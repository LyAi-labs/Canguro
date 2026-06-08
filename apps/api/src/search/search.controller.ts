import { Body, Controller, Post } from '@nestjs/common';
import { searchSchema, type SearchDto } from '@canguro/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly search: SearchService) {}

  // POST para aceptar arrays de filtros cómodamente desde el cliente.
  @Post()
  searchSitters(@Body(new ZodValidationPipe(searchSchema)) dto: SearchDto) {
    return this.search.search(dto);
  }
}
