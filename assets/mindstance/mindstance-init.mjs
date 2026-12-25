import {mountMindstance} from './mindstance-ui.mjs';
const root=document.getElementById('mindstance');
async function initialize(){
  if(!root)return;
  try{
    const json=async name=>{
      const result=await fetch(new URL(name,import.meta.url),{credentials:'same-origin'});
      if(!result.ok)throw Error('Unable to load '+name);
      return result.json();
    };
    const [inferenceDatabase,knowledgeBase,geometricMatrix]=await Promise.all([json('Mindstance_Inference_Database_v0.1.json'),json('Mindstance_Philosophical_Knowledge_Base_v0.1.json'),json('Mindstance_Geometric_Direction_Matrix_v0.1.json')]);
    mountMindstance(root,{inferenceDatabase,knowledgeBase,geometricMatrix});
  }catch(error){
    console.error('Mindstance initialization:',error);
    root.textContent='';
    const message=document.createElement('p');message.textContent='Unable to load the questionnaire. Please reload the page and try again.';message.setAttribute('role','alert');
    const btn=document.createElement('button');btn.type='button';btn.className='ms-button';btn.textContent='Try again';btn.addEventListener('click',()=>{btn.disabled=true;initialize();});
    root.append(message,btn);
  }
}
initialize();
