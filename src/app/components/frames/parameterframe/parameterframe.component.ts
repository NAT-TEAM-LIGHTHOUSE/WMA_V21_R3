import { Component, OnInit } from '@angular/core';
import { applyLoggingDecorator } from 'src/app/services/decorator-application';
import { GlobalObjectsService } from 'src/app/services/global-objects.service';
import { STANDALONE_IMPORTS } from 'src/app/shared_modules/ionic.imports';
import { FrameCanvasComponent } from '../frame-canvas/frame-canvas.component';

@Component({
standalone : true,
imports : [...STANDALONE_IMPORTS,FrameCanvasComponent],
  selector: 'app-parameterframe',
  templateUrl: './parameterframe.component.html',
  styleUrls: ['./parameterframe.component.scss'],
})
export class ParameterframeComponent implements OnInit {
  object_mast:any
  wsdp:any
  sessionObj:any
  wscp:any
  wsdpcl:any
  page_no:any
  frame:any
  constructor(private globalObjects:GlobalObjectsService) {
    if(this.globalObjects.frameFlag){
      return applyLoggingDecorator(this,"parameterFrame")
    }
   }

  ngOnInit() {
   console.log(this.object_mast);
     for(let pageFrame of this.object_mast.Level2){
      for(let frame of pageFrame.Level3){
        if(frame?.apps_page_frame_seqid?.includes('-PARA')){
          this.frame=frame;
        }
      }
    }
  }

}
