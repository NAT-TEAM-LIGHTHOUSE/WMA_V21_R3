import { Component, HostListener, Input, OnInit } from '@angular/core';
import { DeveloperModeLogPage } from '../developer-mode-log/developer-mode-log.page';
import { applyLoggingDecorator } from 'src/app/services/decorator-application';
import { LhsLibService } from 'src/app/services/lhs-lib.service';
import { GlobalObjectsService } from 'src/app/services/global-objects.service';
import { ModalController, PopoverController } from '@ionic/angular/standalone';
import { STANDALONE_IMPORTS } from 'src/app/shared_modules/ionic.imports';

@Component({
  selector: 'app-sucess-msg-box',
  imports : [...STANDALONE_IMPORTS],
  templateUrl: './sucess-msg-box.component.html',
  styleUrls: ['./sucess-msg-box.component.scss'],
})
export class SucessMsgBoxComponent  implements OnInit {

  @Input() msg:any;
  @Input() msgArr:any;
  @Input() item:any;

  constructor(private popOverCtrl : PopoverController,public globalObjects: GlobalObjectsService, public modalCtrl: ModalController) {
    if(this.globalObjects.pagesFlag){
      return applyLoggingDecorator(this,"success_msg-box")
    }
   }

  ngOnInit() {
    // console.log(`comes in onInit of MsgBoxPage component ${new Date().getMinutes()} - ${new Date().getSeconds()} - ${new Date().getMilliseconds()}=====> `);
  }  
  
  @HostListener("document:keydown", ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    switch (event.key) {
      case 'Enter':
        this.close();
        console.log("this is working");
        break;
     
    }
  }


  // @HostListener("keyup.enter")
  close(){
    this.popOverCtrl.dismiss();
  }



  async showDeveloperData() {
    let obj = {
      ws_seq_id: '',
      frame_seq_id: this.item.apps_page_frame_seqid,
      item_seq_id: this.item.apps_item_seqid
    }
    const modal = await this.modalCtrl.create({
      component: DeveloperModeLogPage,
      cssClass: 'my-custom-class',
      componentProps: {
        data: obj,
        requestData: this.item,
        runEvents: this.item.runEvents
      }
    });
    return await modal.present();
  }


}
