import {jobKeyModel,jobKeyArt} from './jobKeys.js';
import {jobRecordModel,jobRecordArt} from './jobRecords.js';
import {jobObjectModel,jobObjectArt} from './jobObjects.js';
import {jobPrintModel,jobPrintArt} from './jobPrints.js';
import {jobRemnantModel,jobRemnantArt} from './jobRemnants.js';

export function jobModel(id){
  return jobKeyModel(id) || jobRecordModel(id) || jobObjectModel(id) || jobPrintModel(id) || jobRemnantModel(id);
}
export function jobArt(g,d,w,h){
  return jobKeyArt(g,d,w,h) ||
    jobRecordArt(g,d,w,h) ||
    jobObjectArt(g,d,w,h) ||
    jobPrintArt(g,d,w,h) ||
    jobRemnantArt(g,d,w,h);
}
