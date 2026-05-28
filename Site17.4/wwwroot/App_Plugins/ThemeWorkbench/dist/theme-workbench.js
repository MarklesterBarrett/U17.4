import{css as o,nothing as d,html as a,LitElement as y}from"@umbraco-cms/backoffice/external/lit";import{UmbLitElement as J}from"@umbraco-cms/backoffice/lit-element";import"@umbraco-cms/backoffice/external/uui";import{UmbModalToken as Me,UMB_MODAL_MANAGER_CONTEXT as G}from"@umbraco-cms/backoffice/modal";import{UMB_AUTH_CONTEXT as Ie}from"@umbraco-cms/backoffice/auth";const K={color:{label:"Color",pathPrefix:"color"},fontWeight:{label:"Font Weight",pathPrefix:"font-weight"},fontFamily:{label:"Font Family",pathPrefix:"font-family"},number:{label:"Number",pathPrefix:"number"},duration:{label:"Duration",pathPrefix:"duration"},dimension:{label:"Dimension",pathPrefix:"dimension"},shadow:{label:"Shadow",pathPrefix:"shadow"},border:{label:"Border",pathPrefix:"border"},typography:{label:"Typography",pathPrefix:"typography"}};function X(t){return t.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")}function B(t,e="color"){const i=X(t);return i?`${Y(e)}.${i}`:""}function Be(t){const e=t.indexOf(".");return e>=0?t.slice(e+1):t}function Ve(t){return K[t].label}function Y(t){return K[t].pathPrefix}function Re(t){return t.length<2?"Alias must be at least 2 characters.":/^[a-z]/.test(t)?/^[a-z0-9-]+$/.test(t)?/--/.test(t)?"Alias cannot contain repeated hyphens.":/[a-z0-9]$/.test(t)?"":"Alias must end with a letter or number.":"Alias can only use lowercase letters, numbers and hyphens.":"Alias must start with a letter."}function _e(t,e="color"){const i=X(t),r=i?`${Y(e)}.${i}`:"";return t.trim()?{alias:i,path:r,errorMessage:Re(i)}:{alias:i,path:r,errorMessage:"Name is required."}}const Z=o`
  .field {
    display: grid;
    gap: 0.5rem;
  }

  .validation {
    color: #b42318;
    font-size: 0.85rem;
    margin: 0;
  }

  .hint {
    color: #5f6876;
    font-size: 0.85rem;
    margin: 0;
  }
`;function c(t){return a`
    <uui-form-layout-item>
      <div class="field">
        <uui-label for=${t.forId}>${t.label}${t.required?" *":""}</uui-label>
        ${t.content}
        ${t.error?a`<p id=${`${t.forId}-error`} class="validation">${t.error}</p>`:d}
        ${t.helpText?a`<p class="hint">${t.helpText}</p>`:d}
      </div>
    </uui-form-layout-item>
  `}const Q=o`
  .label-input {
    width: 100%;
  }
`;function ze(t){return c({label:"Name",forId:"primitive-label",required:!0,error:t.error,content:a`
      <uui-input
        class="label-input"
        id="primitive-label"
        .value=${t.value}
        aria-required="true"
        aria-invalid=${t.error?"true":"false"}
        aria-describedby="primitive-label-error"
        @input=${t.onInput}
        @focusout=${t.onBlur}>
        <uui-input-lock
          slot="append"
          name="alias"
          .label=${t.label}
          placeholder=${t.label}
          .value=${t.alias}
          auto-width
          locked
          readonly>
        </uui-input-lock>
      </uui-input>
    `})}function Ne(t){return t?a`<uui-alert color="danger">${t}</uui-alert>`:d}const ee=o`
  :host {
    display: block;
    min-height: 0;
  }

  :host {
    --theme-workbench-dialog-offset: var(--umb-header-offset, 0px);
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    justify-content: flex-end;
    align-items: stretch;
    background: rgba(23, 32, 51, 0.38);
  }

  .frame {
    display: flex;
    flex: 0 1 auto;
    height: calc(100dvh - var(--theme-workbench-dialog-offset));
    max-height: calc(100dvh - var(--theme-workbench-dialog-offset));
    min-height: 0;
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(500px, calc(100vw - 32px));
    height: 100%;
    max-height: 100%;
    min-height: 0;
    background: #fff;
    border-left: 1px solid #d8dbe1;
  }

  .panel--embedded {
    width: 100%;
    border-left: 0;
  }

  #header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: var(--umb-header-layout-height);
    background-color: var(--uui-color-surface);
    border-bottom: 1px solid var(--uui-color-border);
    box-sizing: border-box;
    z-index: 1;
  }

  #headline {
    display: block;
    margin: 0 var(--uui-size-layout-1);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  #main {
    display: block;
    flex: 1 1 0%;
    min-height: 0;
    overflow-y: auto;
    padding: 0;
    box-sizing: border-box;
  }

  :host([main-no-padding]) #main {
    padding: 0;
  }

  umb-footer-layout {
    flex: 0 0 auto;
    background: #fff;
    border-top: 1px solid #d8dbe1;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  umb-body-layout,
  uui-box {
    display: block;
    min-height: 0;
  }

  uui-box {
    width: 100%;
  }
`;function te(t){return a`
    <div
      class="overlay"
      @click=${t.onClose}
      @keydown=${e=>{e.key==="Escape"&&(e.preventDefault(),t.onClose())}}>
      <div class="frame" @click=${e=>e.stopPropagation()}>
        ${R(t)}
      </div>
    </div>
  `}function R(t,e=!1){return a`
    <div class=${e?"panel panel--embedded":"panel"}>
      <div id="header">
        <h3 id="headline">${t.title}</h3>
      </div>
      <div id="main" class="token-dialog-main">
        <umb-body-layout>
          <uui-box>
            ${Ne(t.errorMessage)}
            ${t.body}
          </uui-box>
        </umb-body-layout>
      </div>
      <umb-footer-layout>
        <uui-button
          slot="actions"
          label="Cancel"
          type="button"
          look="default"
          color="default"
          ?disabled=${t.isSaving}
          @click=${t.onClose}>
          Cancel
        </uui-button>
        <uui-button
          slot="actions"
          .label=${t.isSaving?"Saving...":"Save"}
          type="button"
          look="primary"
          color="positive"
          ?disabled=${t.isSaving}
          @click=${t.onSave}>
          ${t.isSaving?"Saving...":"Save"}
        </uui-button>
      </umb-footer-layout>
    </div>
  `}function S(t="color"){return{type:t,label:"",path:"",originalPath:"",value:h(t),unit:ie(t),shadow:t==="shadow"?x():void 0,border:t==="border"?g():void 0,typography:t==="typography"?v():void 0,description:""}}function h(t){switch(t){case"dimension":case"duration":case"number":case"fontFamily":case"shadow":case"border":case"typography":return"";case"fontWeight":return"400";default:return""}}function ie(t){return t==="duration"?"ms":t==="dimension"?"px":""}function x(){return{offsetX:{value:"0",unit:"px"},offsetY:{value:"4",unit:"px"},blur:{value:"12",unit:"px"},spread:{value:"0",unit:"px"},color:"#00000033"}}function g(){return{width:{value:"1",unit:"px"},style:"solid",color:"#d0d5dd"}}function v(){return{fontFamily:"Arial, sans-serif",fontSize:{value:"1",unit:"rem"},fontStyle:"normal",fontWeight:"400",letterSpacing:{value:"0",unit:"px"},lineHeight:"1.5",textTransform:"none"}}const Oe=o`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .picker {
    width: 3rem;
    height: 3rem;
    padding: 0;
    border: 1px solid #d8dbe1;
    border-radius: 0.5rem;
    background: none;
    cursor: pointer;
  }

  .picker::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  .picker::-webkit-color-swatch {
    border: 0;
    border-radius: 0.4rem;
  }

  .picker--empty {
    background-image:
      linear-gradient(45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(-45deg, #e3e7ec 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #e3e7ec 75%),
      linear-gradient(-45deg, transparent 75%, #e3e7ec 75%);
    background-size: 0.75rem 0.75rem;
    background-position: 0 0, 0 0.375rem, 0.375rem -0.375rem, -0.375rem 0;
    background-color: #fff;
  }

  .picker--empty::-webkit-color-swatch {
    opacity: 0;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;function Ae(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="value-inputs">
        <input
          id="primitive-picker"
          class=${t.value.trim()&&M(t.value)?"picker":"picker picker--empty"}
          type="color"
          .value=${We(t.value)}
          aria-label="Color"
          @input=${t.onPickerInput} />
        <uui-input
          id="primitive-value"
          class="value-text"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${t.onInput}
          @focusout=${t.onBlur}></uui-input>
      </div>
    `})}function Le(t){const e=t.trim();return e?M(e)?"":"Enter a valid hex colour, for example #0055ff.":"Value cannot be empty."}function M(t){return/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t.trim())}function We(t){return M(t)?je(t.trim()):"#000000"}function je(t){if(t.length===4){const[,e,i,r]=t;return`#${e}${e}${i}${i}${r}${r}`.toLowerCase()}return t.slice(0,7).toLowerCase()}const re=[{name:"100 Thin",value:"100"},{name:"200 Extra Light",value:"200"},{name:"300 Light",value:"300"},{name:"400 Regular",value:"400"},{name:"500 Medium",value:"500"},{name:"600 Semi Bold",value:"600"},{name:"700 Bold",value:"700"},{name:"800 Extra Bold",value:"800"},{name:"900 Black",value:"900"}],Ue=o`
  .value-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .value-text {
    flex: 1;
    min-width: 0;
  }
`;function qe(t){const e=[...re.map(i=>({...i,selected:i.value===O(t.value)})),{name:"Custom",value:"__custom__",selected:O(t.value)==="__custom__"}];return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,helpText:"Use a preset weight or enter a custom value between 1 and 1000.",content:a`
      <div class="value-inputs">
        <uui-select
          id="primitive-font-weight-preset"
          label="Font weight preset"
          .options=${e}
          @change=${t.onPresetChange}>
        </uui-select>
        <uui-input
          id="primitive-value"
          class="value-text"
          type="number"
          min="1"
          max="1000"
          step="1"
          inputmode="numeric"
          pattern="[0-9]*"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function He(t){const e=t.trim();if(!e)return"Please enter a font weight.";if(!/^\d+$/.test(e))return"Font weight must be a number.";const i=Number.parseInt(e,10);return i>=1&&i<=1e3?"":"Font weight must be between 1 and 1000."}function Je(t){if(!/^\d+$/.test(t))return!1;const e=Number.parseInt(t,10);return e>=1&&e<=1e3}function O(t){return re.some(e=>e.value===t.trim())?t.trim():"__custom__"}const Ge=o`
  .font-family-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }
`;function Ke(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="font-family-stack">
        <uui-input
          id="primitive-value"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function ae(t){const e=t.trim();return e?e.length<2?"Font family must be at least 2 characters.":ne(e)?"":"Font family contains unsupported characters.":"Please enter a font family."}function Xe(t){return ae(t)===""}function Ye(t){const e=t.trim();return ne(e)?`font-family: ${e};`:""}function ne(t){return!t||/[<>{};]/.test(t)?!1:!/script/i.test(t)}const Ze=/(px|rem|em|%|vh|vw|ms|s)\s*$/i,Qe=/^-?(?:\d+\.?\d*|\.\d+)$/,et=o`
  .number-inputs {
    display: flex;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .number-preview {
    width: 3rem;
    height: 3rem;
    flex: 0 0 auto;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.1rem;
    color: #172033;
    text-align: center;
    line-height: 1.15;
  }

  .number-preview__value {
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.15;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .number-preview__label {
    color: #5f6876;
    font-size: 10px;
    line-height: 1.15;
    white-space: nowrap;
  }

  .number-value {
    flex: 1;
    min-width: 0;
  }
`;function tt(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="number-inputs">
        <span class="number-preview" aria-hidden="true">
          <span class="number-preview__value">${rt(t.value)}</span>
          <span class="number-preview__label">Number</span>
        </span>
        <uui-input
          id="primitive-value"
          class="number-value"
          type="number"
          step="any"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
      </div>
    `})}function it(t){const e=t.trim();return e?z(e)?"Number primitives cannot contain CSS units.":_(e)?"":"Value must be a valid number.":"Please enter a number."}function _(t){const e=t.trim();if(!e||z(e)||!Qe.test(e))return!1;const i=Number(e);return Number.isFinite(i)}function rt(t){return _(t)?t.trim():"0"}function at(t){const e=t.trim();return!e||!z(e)&&/^-?(?:\d*\.?\d*)$/.test(e)}function z(t){return Ze.test(t)}const se=["ms","s"],nt=o`
  .duration-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }

  .duration-value {
    flex: 1 1 auto;
    min-width: 0;
  }

  .duration-unit {
    flex: 0 0 5rem;
  }
`;function st(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="duration-inputs">
        <uui-input
          id="primitive-value"
          class="duration-value"
          type="number"
          step="any"
          min="0"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-duration-unit"
          class="duration-unit"
          label="Duration unit"
          .options=${se.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function oe(t,e){const i=t.trim();if(!i)return"Please enter a duration value.";if(!dt(i))return"Duration must be a valid number.";const r=Number(i);return Number.isFinite(r)?r<0?"Duration cannot be negative.":lt(e)?"":"Duration unit must be ms or s.":"Duration must be a valid number."}function ot(t,e){return oe(t,e)===""}function lt(t){return se.includes(t)}function ut(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function dt(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}const le=["px","rem"],ct=o`
  .dimension-inputs {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
  }


  .dimension-value {
    flex: 1 1 auto;
    min-width: 0;
  }

  .dimension-unit {
    flex: 0 0 5rem;
  }
`;function ht(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="dimension-inputs">
        <uui-input
          id="primitive-value"
          class="dimension-value"
          type="number"
          step="any"
          .value=${t.value}
          aria-required="true"
          aria-invalid=${t.error?"true":"false"}
          aria-describedby="primitive-value-error"
          @beforeinput=${t.onBeforeInput}
          @paste=${t.onPaste}
          @input=${t.onInput}
          @focusout=${t.onBlur}>
        </uui-input>
        <uui-select
          id="primitive-dimension-unit"
          class="dimension-unit"
          label="Dimension unit"
          .options=${le.map(e=>({name:e,value:e,selected:e===t.unit}))}
          @change=${t.onUnitChange}>
        </uui-select>
      </div>
    `})}function ue(t,e){const i=t.trim();if(!i)return"Please enter a dimension value.";if(!gt(i))return"Dimension must be a valid number.";const r=Number(i);return Number.isFinite(r)?r!==0&&!e.trim()?"Non-zero dimensions require a unit.":mt(e)?"":"Dimension unit must be px or rem.":"Dimension must be a valid number."}function pt(t,e){return ue(t,e)===""}function mt(t){return le.includes(t)}function ft(t){const e=t.trim();return!e||/^(?:\d*\.?\d*)$/.test(e)}function gt(t){return/^(?:\d+\.?\d*|\.\d+)$/.test(t)}function de(t){const e=pe(t);return a`
    <span class="primitive-preview primitive-preview--shadow" aria-hidden="true">
      <span class="primitive-preview__shadow-tile" style=${e?`box-shadow:${e};`:""}></span>
    </span>
  `}const ce=["px","rem"],vt=o`
  .shadow-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .shadow-row {
    display: grid;
    grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .shadow-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .shadow-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .shadow-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;function yt(t){const e=[{key:"offsetX",label:"Offset X",value:t.value.offsetX},{key:"offsetY",label:"Offset Y",value:t.value.offsetY},{key:"blur",label:"Blur",value:t.value.blur},{key:"spread",label:"Spread",value:t.value.spread}];return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="shadow-stack">
        ${e.map(i=>a`
          <div class="shadow-row">
            <span class="shadow-label">${i.label}</span>
            <uui-input
              id=${i.key==="offsetX"?"primitive-value":`primitive-shadow-${i.key}`}
              type="number"
              step="any"
              .value=${i.value.value}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${r=>t.onNumberInput(i.key,r)}
              @focusout=${t.onBlur}>
            </uui-input>
            <uui-select
              label=${`${i.label} unit`}
              .options=${ce.map(r=>({name:r,value:r,selected:r===i.value.unit}))}
              @change=${r=>t.onUnitChange(i.key,r)}>
            </uui-select>
          </div>
        `)}

        <div class="shadow-row">
          <span class="shadow-label">Color</span>
          <uui-input
            id="primitive-shadow-color"
            .value=${t.value.color}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onColorInput}
            @focusout=${t.onBlur}>
          </uui-input>
          <input
            type="color"
            .value=${kt(t.value.color)}
            aria-label="Shadow colour picker"
            @input=${t.onColorPickerInput}
            @focusout=${t.onBlur} />
        </div>

        <div class="shadow-preview-row">
          ${de(t.value)}
          <span class="shadow-preview-copy">${pe(t.value)}</span>
        </div>
      </div>
    `})}function he(t){if(!t)return"Offset X must be a valid number.";const e=E(t.offsetX.value,!0,"Offset X must be a valid number.");if(e)return e;const i=E(t.offsetY.value,!0,"Offset Y must be a valid number.");if(i)return i;const r=E(t.blur.value,!1,"Blur must be zero or greater.");if(r)return r;const n=E(t.spread.value,!0,"Spread must be a valid number.");if(n)return n;if(![t.offsetX.unit,t.offsetY.unit,t.blur.unit,t.spread.unit].every(wt))return"Shadow unit must be px or rem.";const s=t.color.trim();return!s||!/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)?"Shadow colour is required.":""}function bt(t){return he(t)===""}function pe(t){return t?[F(t.offsetX),F(t.offsetY),F(t.blur),F(t.spread),t.color.trim()].filter(Boolean).join(" "):""}function E(t,e,i){const r=t.trim();if(!r)return i;const n=Number(r);return!Number.isFinite(n)||!e&&n<0?i:""}function wt(t){return ce.includes(t)}function F(t){const e=Number(t.value.trim());return Number.isFinite(e)?e===0?"0":`${$t(t.value)}${t.unit}`:""}function $t(t){const e=Number(t.trim());return Number.isFinite(e)?String(e):t.trim()}function kt(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(t.trim())?t.trim():"#000000"}function me(t,e){const i=e?.trim()||St(t);return a`
    <span class="primitive-preview primitive-preview--border" aria-hidden="true">
      <span class="primitive-preview__border-tile" style=${i?`border:${i};`:""}></span>
    </span>
  `}function St(t){return t?`${Number(t.width.value.trim())}${t.width.unit} ${t.style} ${xt(t.color)}`.trim():""}function xt(t){const e=t.trim(),i=e.match(/^\{([^}]+)\}$/);return i?`var(--${i[1].replaceAll(".","-")})`:e}const fe=["px","rem"],ge=["solid","dashed","dotted","double","none"],Et=o`
  .border-stack {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .border-row {
    display: grid;
    grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .border-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .border-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .border-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;function Ft(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="border-stack">
        <div class="border-row">
          <span class="border-label">Width</span>
          <uui-input
            id="primitive-value"
            type="number"
            step="any"
            .value=${t.value.width.value}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onWidthInput}
            @focusout=${t.onBlur}>
          </uui-input>
          <uui-select
            label="Border width unit"
            .options=${fe.map(e=>({name:e,value:e,selected:e===t.value.width.unit}))}
            @change=${t.onWidthUnitChange}>
          </uui-select>
        </div>

        <div class="border-row">
          <span class="border-label">Style</span>
          <uui-select
            style="grid-column: 2 / span 2;"
            label="Border style"
            .options=${ge.map(e=>({name:e,value:e,selected:e===t.value.style}))}
            @change=${t.onStyleChange}>
          </uui-select>
        </div>

        <div class="border-row">
          <span class="border-label">Color</span>
          <uui-input
            id="primitive-border-color"
            style="grid-column: 2 / span 2;"
            .value=${t.value.color}
            aria-invalid=${t.error?"true":"false"}
            aria-describedby="primitive-value-error"
            @input=${t.onColorInput}
            @focusout=${t.onBlur}>
          </uui-input>
        </div>

        <div class="border-preview-row">
          ${me(t.value)}
          <span class="border-preview-copy">${Dt(t.value)}</span>
        </div>
      </div>
    `})}function ve(t){if(!t)return"Border width must be a valid positive number.";const e=t.width.value.trim();if(!e)return"Border width must be a valid positive number.";const i=Number(e);if(!Number.isFinite(i)||i<=0)return"Border width must be a valid positive number.";if(!fe.includes(t.width.unit))return"Border width unit must be px or rem.";if(!ge.includes(t.style))return"Border style is invalid.";const r=t.color.trim();return r?Pt(r)?"":"Border colour must be a hex value or token reference.":"Border colour is required."}function Ct(t){return ve(t)===""}function Dt(t){return t?`${Tt(t.width.value,t.width.unit)} ${t.style} ${t.color.trim()}`.trim():""}function Pt(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(t)||/^\{[^}]+\}$/.test(t)}function Tt(t,e){const i=Number(t.trim());return Number.isFinite(i)?`${i}${e}`:""}function ye(t,e){return a`
    <span class="primitive-preview primitive-preview--typography" aria-hidden="true">
      <span class="primitive-preview__typography-sample" style=${Rt(t,e)}>Ag</span>
    </span>
  `}const P=["px","rem"],be=["normal","italic"],we=["none","uppercase","lowercase","capitalize"],Mt=o`
  .typography-stack {
    display: grid;
    gap: var(--uui-size-space-5);
  }

  .typography-group {
    display: grid;
    gap: var(--uui-size-space-4);
  }

  .typography-row {
    display: grid;
    grid-template-columns: minmax(5rem, auto) minmax(0, 1fr) 5rem;
    gap: var(--uui-size-space-4);
    align-items: center;
  }

  .typography-row--wide {
    grid-template-columns: minmax(5rem, auto) minmax(0, 1fr);
  }

  .typography-label {
    color: #5f6876;
    font-size: 0.85rem;
    font-weight: 600;
  }

  .typography-split {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--uui-size-space-4);
  }

  .typography-preview-row {
    display: flex;
    align-items: center;
    gap: var(--uui-size-space-4);
    min-width: 0;
  }

  .typography-preview-copy {
    min-width: 0;
    color: #5f6876;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;function It(t){return c({label:"Value",forId:"primitive-value",required:!0,error:t.error,content:a`
      <div class="typography-stack">
        <div class="typography-group">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Family</span>
            <uui-input
              id="primitive-value"
              .value=${t.value.fontFamily}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${t.onFontFamilyInput}
              @focusout=${t.onBlur}>
            </uui-input>
          </div>

          <div class="typography-row">
            <span class="typography-label">Size</span>
            <uui-input
              id="primitive-typography-font-size"
              type="number"
              step="any"
              .value=${t.value.fontSize.value}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${t.onFontSizeInput}
              @focusout=${t.onBlur}>
            </uui-input>
            <uui-select
              label="Font size unit"
              .options=${P.map(e=>({name:e,value:e,selected:e===t.value.fontSize.unit}))}
              @change=${t.onFontSizeUnitChange}>
            </uui-select>
          </div>
        </div>

        <div class="typography-group typography-split">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Style</span>
            <uui-select
              label="Font style"
              .options=${be.map(e=>({name:e,value:e,selected:e===t.value.fontStyle}))}
              @change=${t.onFontStyleChange}>
            </uui-select>
          </div>

          <div class="typography-row typography-row--wide">
            <span class="typography-label">Weight</span>
            <uui-input
              id="primitive-typography-font-weight"
              .value=${t.value.fontWeight}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${t.onFontWeightInput}
              @focusout=${t.onBlur}>
            </uui-input>
          </div>
        </div>

        <div class="typography-group typography-split">
          <div class="typography-row">
            <span class="typography-label">Spacing</span>
            <uui-input
              id="primitive-typography-letter-spacing"
              type="number"
              step="any"
              .value=${t.value.letterSpacing.value}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${t.onLetterSpacingInput}
              @focusout=${t.onBlur}>
            </uui-input>
            <uui-select
              label="Letter spacing unit"
              .options=${P.map(e=>({name:e,value:e,selected:e===t.value.letterSpacing.unit}))}
              @change=${t.onLetterSpacingUnitChange}>
            </uui-select>
          </div>

          <div class="typography-row typography-row--wide">
            <span class="typography-label">Line height</span>
            <uui-input
              id="primitive-typography-line-height"
              type="number"
              step="any"
              .value=${t.value.lineHeight}
              aria-invalid=${t.error?"true":"false"}
              aria-describedby="primitive-value-error"
              @input=${t.onLineHeightInput}
              @focusout=${t.onBlur}>
            </uui-input>
          </div>
        </div>

        <div class="typography-group">
          <div class="typography-row typography-row--wide">
            <span class="typography-label">Transform</span>
            <uui-select
              label="Text transform"
              .options=${we.map(e=>({name:e,value:e,selected:e===t.value.textTransform}))}
              @change=${t.onTextTransformChange}>
            </uui-select>
          </div>
        </div>

        <div class="typography-preview-row">
          ${ye(t.value)}
          <span class="typography-preview-copy">${Vt(t.value)}</span>
        </div>
      </div>
    `})}function $e(t){if(!t||!t.fontFamily.trim())return"Font family is required.";const e=Number(t.fontSize.value.trim());if(!Number.isFinite(e)||e<=0)return"Font size must be a valid positive number.";if(!P.includes(t.fontSize.unit))return"Font size unit must be px or rem.";if(!be.includes(t.fontStyle))return"Font style is invalid.";if(!T(t.fontWeight)){const n=Number.parseInt(t.fontWeight.trim(),10);if(!Number.isInteger(n)||n<1||n>1e3)return"Font weight must be a number between 1 and 1000 or a token reference."}const i=Number(t.letterSpacing.value.trim());if(!Number.isFinite(i))return"Letter spacing must be a valid number.";if(!P.includes(t.letterSpacing.unit))return"Letter spacing unit must be px or rem.";const r=Number(t.lineHeight.trim());return!Number.isFinite(r)||r<=0?"Line height must be a valid unitless number.":we.includes(t.textTransform)?"":"Text transform is invalid."}function Bt(t){return $e(t)===""}function Vt(t){return t?`${_t(t.fontFamily)} · ${Number(t.fontSize.value)}${t.fontSize.unit} / ${t.lineHeight.trim()} · ${t.fontWeight.trim()}`:""}function Rt(t,e){if(!t)return"";if(e?.trim())return`font:${e.trim()}; letter-spacing:${Number(t.letterSpacing.value)}${t.letterSpacing.unit}; text-transform:${t.textTransform};`;const i=T(t.fontFamily)?"":zt(t.fontFamily),r=T(t.fontWeight)?"":t.fontWeight.trim();return[i?`font-family:${i};`:"",`font-size:${Number(t.fontSize.value)}${t.fontSize.unit};`,`font-style:${t.fontStyle};`,r?`font-weight:${r};`:"",`letter-spacing:${Number(t.letterSpacing.value)}${t.letterSpacing.unit};`,`line-height:${t.lineHeight.trim()};`,`text-transform:${t.textTransform};`].join(" ")}function _t(t){const e=t.trim();if(T(e)){const i=e.slice(1,-1);return(i.split(".").at(-1)??i).replace(/-/g," ")}return Nt(e)}function zt(t){return t.split(",").map(e=>e.trim()).filter(Boolean).join(", ")}function Nt(t){return t.split(",")[0]?.trim().replace(/^['"]+|['"]+$/g,"")||"Font"}function T(t){return/^\{[^}]+\}$/.test(t.trim())}class Ot extends y{static{this.properties={heading:{type:String},model:{attribute:!1},emptyMessage:{type:String},autofocusSection:{type:Boolean},interactive:{type:Boolean}}}static{this.styles=o`
    :host {
      display: block;
    }

    .section {
      display: grid;
      gap: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #eceef2;
      outline: none;
    }

    .section-header {
      display: grid;
      gap: 0.35rem;
    }

    .section-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: #172033;
    }

    .section-copy {
      margin: 0;
      color: #5f6876;
      line-height: 1.5;
    }

    .group-stack {
      display: grid;
      gap: 0.65rem;
    }

    .group {
      display: grid;
      gap: 0.35rem;
    }

    .group-title {
      color: #435066;
      font-size: 0.84rem;
      font-weight: 700;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.45rem;
    }

    .relationship-item {
      display: block;
    }

    .relationship-label,
    .relationship-button {
      color: #172033;
      font-weight: 600;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-button {
      display: inline-flex;
      align-items: baseline;
      gap: 0.35rem;
      padding: 0;
      border: 0;
      background: transparent;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .relationship-button:hover {
      text-decoration: underline;
    }

    .relationship-button:focus-visible {
      outline: 2px solid #0b63ce;
      outline-offset: 2px;
      border-radius: 0.2rem;
    }

    .relationship-arrow {
      color: #5f6876;
      flex: 0 0 auto;
    }
  `}constructor(){super(),this.heading="Relationships",this.model=void 0,this.emptyMessage="No references found.",this.autofocusSection=!1,this.interactive=!1}updated(e){this.autofocusSection&&e.has("autofocusSection")&&this.updateComplete.then(()=>this.focusSection())}render(){return a`
      <section class="section" aria-label=${this.heading} tabindex="-1">
        <div class="section-header">
          <h4 class="section-title">${this.heading}</h4>
          <p class="section-copy">
            ${this.model?.totalCount?`This token is still used by ${this.model.totalCount} semantic token${this.model.totalCount===1?"":"s"}.`:this.emptyMessage}
          </p>
        </div>
        ${this.model?.totalCount?this.renderSections(this.model):d}
      </section>
    `}renderSections(e){return a`${this.renderGroupStack(e.directGroups)}`}renderGroupStack(e){const i=e.length>1;return a`
      <div class="group-stack">
        ${e.map(r=>a`
          <div class="group">
            ${i?a`<div class="group-title">${r.label}</div>`:d}
            <ul class="relationship-list">
              ${r.nodes.map(n=>this.renderRelationshipItem(n))}
            </ul>
          </div>
        `)}
      </div>
    `}renderRelationshipItem(e){return this.interactive?a`
        <li class="relationship-item">
          <button
            class="relationship-button"
            type="button"
            aria-label=${`Open ${e.path}`}
            @click=${()=>this.openRelationship(e.path)}
            @keydown=${i=>this.onRelationshipKeyDown(i,e.path)}>
            <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
            <span>${e.path}</span>
          </button>
        </li>
      `:a`
      <li class="relationship-item">
        <div class="relationship-label">
          <span class="relationship-arrow" aria-hidden="true">&#8594;</span>
          <span> ${e.path}</span>
        </div>
      </li>
    `}onRelationshipKeyDown(e,i){e.key!==" "&&e.key!=="Spacebar"||(e.preventDefault(),this.openRelationship(i))}openRelationship(e){this.dispatchEvent(new CustomEvent("open-related-token",{bubbles:!0,composed:!0,detail:{path:e}}))}focusSection(){const e=this.renderRoot.querySelector(".section");e?.scrollIntoView({block:"nearest"}),e?.focus()}}customElements.define("theme-token-relationships",Ot);class At extends y{static{this.properties={open:{type:Boolean,reflect:!0},title:{type:String},model:{attribute:!1},existingPaths:{attribute:!1},errorMessage:{type:String},isSaving:{type:Boolean},embedded:{type:Boolean},relationshipModel:{attribute:!1},focusRelationships:{type:Boolean},labelError:{state:!0},valueError:{state:!0},hasSubmitted:{state:!0},touchedFields:{state:!0}}}static{this.styles=[ee,Z,Q,Oe,Ue,Ge,et,nt,ct,vt,Et,Mt,o`
      .relationship-stack {
        display: grid;
        gap: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #eceef2;
      }

      .relationship-summary {
        display: grid;
        gap: 0.35rem;
      }

      .relationship-summary__title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: #172033;
      }

      .relationship-summary__value {
        margin: 0;
        color: #435066;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
    `]}constructor(){super(),this.open=!1,this.title="Edit Primitive",this.errorMessage="",this.isSaving=!1,this.embedded=!1,this.existingPaths=[],this.relationshipModel=void 0,this.focusRelationships=!1,this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=A(),this.model=S("color")}updated(e){e.has("open")&&this.open&&(this.labelError="",this.valueError="",this.hasSubmitted=!1,this.touchedFields=A())}onLabelInput(e){if(e.composedPath().some(n=>n instanceof HTMLElement&&n.tagName==="UUI-INPUT-LOCK"))return;const i=e.currentTarget,r={...this.model,label:i.value};r.path=B(r.label,r.type),this.model=r,this.updateFieldValidation("label")}onTypeChange(e){if(this.isEditMode)return;const i=e.target.value,r={...this.model,type:i,path:B(this.model.label,i),value:Wt(i,this.model),unit:jt(i,this.model),shadow:Ut(i,this.model),border:qt(i,this.model),typography:Ht(i,this.model)};this.model=r,this.updateFieldValidation("label"),this.updateFieldValidation("value")}onInput(e,i){const r=e.target,n=i==="value"&&this.model.type==="fontWeight"?Jt(r.value):r.value,s={...this.model,[i]:n};this.model=s,this.updateFieldValidation(i)}onPickerInput(e){const i=e.target;this.model={...this.model,value:i.value},this.updateFieldValidation("value")}onFieldBlur(e){this.touchedFields={...this.touchedFields,[e]:!0},this.validateField(e)}validateField(e){if(e==="label"){const i=_e(this.model.label,this.model.type);if(i.errorMessage){this.labelError=i.errorMessage;return}if(this.pathExists(i.path)){this.labelError="A primitive with this alias already exists.";return}this.labelError=""}e==="value"&&(this.valueError=Lt(this.model))}validateForm(){this.hasSubmitted=!0,this.validateField("label"),this.validateField("value");const e=this.labelError?"primitive-label":this.valueError?"primitive-value":"";return e?(this.renderRoot.querySelector(`#${e}`)?.focus(),!1):!0}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-editor"))}save(){const e={...this.model,label:this.model.label.trim(),path:B(this.model.label,this.model.type),value:this.model.value.trim(),unit:this.model.unit?.trim(),shadow:this.model.shadow?N(this.model.shadow):void 0,border:this.model.border?Se(this.model.border):void 0,typography:this.model.typography?xe(this.model.typography):void 0};this.model=e,this.validateForm()&&this.dispatchEvent(new CustomEvent("save-primitive",{detail:this.model}))}get isEditMode(){return!!this.model.originalPath?.trim()}get typeOptions(){return[{name:"Color",value:"color",selected:this.model.type==="color"},{name:"Font Weight",value:"fontWeight",selected:this.model.type==="fontWeight"},{name:"Font Family",value:"fontFamily",selected:this.model.type==="fontFamily"},{name:"Number",value:"number",selected:this.model.type==="number"},{name:"Duration",value:"duration",selected:this.model.type==="duration"},{name:"Dimension",value:"dimension",selected:this.model.type==="dimension"},{name:"Shadow",value:"shadow",selected:this.model.type==="shadow"},{name:"Border",value:"border",selected:this.model.type==="border"},{name:"Typography",value:"typography",selected:this.model.type==="typography"}]}get fontWeightPresetValue(){return this.model.value.trim()}onFontWeightPresetChange(e){const i=e.target.value;!i||i==="__custom__"||(this.model={...this.model,value:i},this.updateFieldValidation("value"))}onFontWeightBeforeInput(e){e.data&&(/^\d+$/.test(e.data)||e.preventDefault())}onFontWeightPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!/^\d+$/.test(i.trim())&&e.preventDefault()}onNumberBeforeInput(e){e.data&&(/^[0-9.\-]+$/.test(e.data)||e.preventDefault())}onNumberPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!at(i)&&e.preventDefault()}onDurationBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDurationPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!ut(i)&&e.preventDefault()}onDurationUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}onDimensionBeforeInput(e){e.data&&(/^[0-9.]+$/.test(e.data)||e.preventDefault())}onDimensionPaste(e){const i=e.clipboardData?.getData("text")??"";i&&!ft(i)&&e.preventDefault()}onDimensionUnitChange(e){this.model={...this.model,unit:e.target.value},this.updateFieldValidation("value")}onShadowNumberInput(e,i){const r=i.target;this.model={...this.model,shadow:Gt(this.model.shadow,e,r.value)},this.updateFieldValidation("value")}onShadowUnitChange(e,i){this.model={...this.model,shadow:Kt(this.model.shadow,e,i.target.value)},this.updateFieldValidation("value")}onShadowColorInput(e){const i=e.target;this.model={...this.model,shadow:{...this.model.shadow??x(),color:i.value}},this.updateFieldValidation("value")}onBorderWidthInput(e){const i=e.target;this.model={...this.model,border:{...this.model.border??g(),width:{...this.model.border?.width??g().width,value:i.value}}},this.updateFieldValidation("value")}onBorderWidthUnitChange(e){this.model={...this.model,border:{...this.model.border??g(),width:{...this.model.border?.width??g().width,unit:e.target.value}}},this.updateFieldValidation("value")}onBorderStyleChange(e){this.model={...this.model,border:{...this.model.border??g(),style:e.target.value}},this.updateFieldValidation("value")}onBorderColorInput(e){const i=e.target;this.model={...this.model,border:{...this.model.border??g(),color:i.value}},this.updateFieldValidation("value")}onTypographyInput(e,i){this.model={...this.model,typography:{...this.model.typography??v(),[e]:i}},this.updateFieldValidation("value")}renderTypeField(){return this.isEditMode?c({label:"Type",forId:"primitive-type",required:!0,content:a`<uui-input id="primitive-type" .value=${Ve(this.model.type)} disabled></uui-input>`}):c({label:"Type",forId:"primitive-type",required:!0,content:a`
        <uui-select
          id="primitive-type"
          label="Primitive type"
          .options=${this.typeOptions}
          @change=${e=>this.onTypeChange(e)}>
        </uui-select>
      `})}renderColorValueField(){return Ae({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onPickerInput:e=>this.onPickerInput(e),onBlur:()=>this.onFieldBlur("value")})}renderFontWeightValueField(){return qe({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onPresetChange:e=>this.onFontWeightPresetChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onFontWeightBeforeInput(e),onPaste:e=>this.onFontWeightPaste(e)})}renderFontFamilyValueField(){return Ke({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value")})}renderNumberValueField(){return tt({value:this.model.value,error:this.valueError,onInput:e=>this.onInput(e,"value"),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onNumberBeforeInput(e),onPaste:e=>this.onNumberPaste(e)})}renderDurationValueField(){return st({value:this.model.value,unit:this.model.unit??"ms",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDurationUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDurationBeforeInput(e),onPaste:e=>this.onDurationPaste(e)})}renderDimensionValueField(){return ht({value:this.model.value,unit:this.model.unit??"px",error:this.valueError,onInput:e=>this.onInput(e,"value"),onUnitChange:e=>this.onDimensionUnitChange(e),onBlur:()=>this.onFieldBlur("value"),onBeforeInput:e=>this.onDimensionBeforeInput(e),onPaste:e=>this.onDimensionPaste(e)})}renderShadowValueField(){return yt({value:this.model.shadow??x(),error:this.valueError,onNumberInput:(e,i)=>this.onShadowNumberInput(e,i),onUnitChange:(e,i)=>this.onShadowUnitChange(e,i),onColorInput:e=>this.onShadowColorInput(e),onColorPickerInput:e=>this.onShadowColorInput(e),onBlur:()=>this.onFieldBlur("value")})}renderBorderValueField(){return Ft({value:this.model.border??g(),error:this.valueError,onWidthInput:e=>this.onBorderWidthInput(e),onWidthUnitChange:e=>this.onBorderWidthUnitChange(e),onStyleChange:e=>this.onBorderStyleChange(e),onColorInput:e=>this.onBorderColorInput(e),onBlur:()=>this.onFieldBlur("value")})}renderTypographyValueField(){return It({value:this.model.typography??v(),error:this.valueError,onFontFamilyInput:e=>this.onTypographyInput("fontFamily",e.target.value),onFontSizeInput:e=>this.onTypographyInput("fontSize",{...this.model.typography?.fontSize??v().fontSize,value:e.target.value}),onFontSizeUnitChange:e=>this.onTypographyInput("fontSize",{...this.model.typography?.fontSize??v().fontSize,unit:e.target.value}),onFontStyleChange:e=>this.onTypographyInput("fontStyle",e.target.value),onFontWeightInput:e=>this.onTypographyInput("fontWeight",e.target.value),onLetterSpacingInput:e=>this.onTypographyInput("letterSpacing",{...this.model.typography?.letterSpacing??v().letterSpacing,value:e.target.value}),onLetterSpacingUnitChange:e=>this.onTypographyInput("letterSpacing",{...this.model.typography?.letterSpacing??v().letterSpacing,unit:e.target.value}),onLineHeightInput:e=>this.onTypographyInput("lineHeight",e.target.value),onTextTransformChange:e=>this.onTypographyInput("textTransform",e.target.value),onBlur:()=>this.onFieldBlur("value")})}renderRelationshipSummary(){return a`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">${this.getRelationshipValue()}</p>
        </div>
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${!0}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No semantic tokens use this token yet.">
        </theme-token-relationships>
      </div>
    `}render(){if(!this.open)return a``;const e={title:this.title,errorMessage:this.errorMessage,isSaving:this.isSaving,onClose:()=>this.close(),onSave:()=>this.save(),body:a`
        ${this.renderTypeField()}
        ${ze({label:"Alias",value:this.model.label,alias:Be(this.model.path),error:this.labelError,onInput:i=>this.onLabelInput(i),onBlur:()=>this.onFieldBlur("label")})}
        ${this.model.type==="fontWeight"?this.renderFontWeightValueField():this.model.type==="fontFamily"?this.renderFontFamilyValueField():this.model.type==="number"?this.renderNumberValueField():this.model.type==="duration"?this.renderDurationValueField():this.model.type==="dimension"?this.renderDimensionValueField():this.model.type==="shadow"?this.renderShadowValueField():this.model.type==="border"?this.renderBorderValueField():this.model.type==="typography"?this.renderTypographyValueField():this.renderColorValueField()}
        ${this.isEditMode?this.renderRelationshipSummary():a``}
      `};return this.embedded?R(e,!0):te(e)}pathExists(e){if(!e)return!1;const i=this.model.originalPath?.trim().toLowerCase()??"";return this.existingPaths.some(r=>{const n=r.trim().toLowerCase();return n===e.toLowerCase()&&n!==i})}updateFieldValidation(e){if(!this.shouldShowFieldError(e)){this.clearFieldError(e);return}this.validateField(e)}shouldShowFieldError(e){return(e==="label"||e==="value")&&(this.hasSubmitted||this.touchedFields[e])}clearFieldError(e){e==="label"&&(this.labelError=""),e==="value"&&(this.valueError="")}getRelationshipValue(){return this.model.type==="shadow"&&this.model.shadow?`${this.model.shadow.offsetX.value}${this.model.shadow.offsetX.unit} ${this.model.shadow.offsetY.value}${this.model.shadow.offsetY.unit} ${this.model.shadow.blur.value}${this.model.shadow.blur.unit} ${this.model.shadow.spread.value}${this.model.shadow.spread.unit} ${this.model.shadow.color}`.trim():this.model.type==="border"&&this.model.border?`${this.model.border.width.value}${this.model.border.width.unit} ${this.model.border.style} ${this.model.border.color}`.trim():this.model.type==="typography"&&this.model.typography?`${this.model.typography.fontFamily} · ${this.model.typography.fontSize.value}${this.model.typography.fontSize.unit} / ${this.model.typography.lineHeight} · ${this.model.typography.fontWeight}`.trim():(this.model.type==="duration"||this.model.type==="dimension")&&this.model.unit?`${this.model.value}${this.model.unit}`:this.model.value}}customElements.define("theme-primitive-editor",At);function Lt(t){return t.type==="fontWeight"?He(t.value):t.type==="fontFamily"?ae(t.value):t.type==="number"?it(t.value):t.type==="duration"?oe(t.value,t.unit??""):t.type==="dimension"?ue(t.value,t.unit??""):t.type==="shadow"?he(t.shadow):t.type==="border"?ve(t.border):t.type==="typography"?$e(t.typography):Le(t.value)}function Wt(t,e){const i=e.value.trim();return i?e.type===t?e.value:(e.type==="color"&&!M(i)||e.type==="fontWeight"&&!Je(i)||e.type==="fontFamily"&&!Xe(i)||e.type==="number"&&!_(i)||e.type==="duration"&&!ot(i,e.unit??"")||e.type==="dimension"&&!pt(i,e.unit??"")||e.type==="shadow"&&!bt(e.shadow)||e.type==="border"&&!Ct(e.border)||e.type==="typography"&&!Bt(e.typography),h(t)):h(t)}function jt(t,e){return e.type===t?e.unit??"":ie(t)}function Ut(t,e){if(t==="shadow")return e.type==="shadow"&&e.shadow?N(e.shadow):x()}function qt(t,e){if(t==="border")return e.type==="border"&&e.border?Se(e.border):g()}function Ht(t,e){if(t==="typography")return e.type==="typography"&&e.typography?xe(e.typography):v()}function A(){return{label:!1,value:!1}}function Jt(t){return t.replace(/\D+/g,"")}function Gt(t,e,i){const r=ke(t);return e==="color"?(r.color=i,r):(r[e]={...r[e],value:i},r)}function Kt(t,e,i){const r=ke(t);return e==="color"||(r[e]={...r[e],unit:i}),r}function N(t){return{offsetX:$(t.offsetX),offsetY:$(t.offsetY),blur:$(t.blur),spread:$(t.spread),color:t.color.trim()}}function $(t){return{value:t.value.trim(),unit:t.unit.trim()}}function ke(t){return N(t??x())}function Se(t){return{width:$(t.width),style:t.style,color:t.color.trim()}}function xe(t){return{fontFamily:t.fontFamily.trim(),fontSize:$(t.fontSize),fontStyle:t.fontStyle,fontWeight:t.fontWeight.trim(),letterSpacing:$(t.letterSpacing),lineHeight:t.lineHeight.trim(),textTransform:t.textTransform}}class Xt extends y{static{this.properties={open:{type:Boolean,reflect:!0},item:{attribute:!1},check:{attribute:!1},dependents:{attribute:!1},relationshipModel:{attribute:!1},errorMessage:{type:String},isChecking:{type:Boolean},isDeleting:{type:Boolean}}}static{this.styles=o`
    :host {
      display: contents;
    }

    dialog {
      width: min(52rem, calc(100vw - 2rem));
      max-width: 100%;
      max-height: calc(100vh - 2rem);
      padding: 0;
      border: 0;
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 1.5rem 3rem rgba(23, 32, 51, 0.24);
    }

    dialog::backdrop {
      background: rgba(23, 32, 51, 0.48);
    }

    uui-dialog-layout {
      display: block;
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    .body--blocked {
      gap: 0.9rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    .used-by {
      display: grid;
      gap: 0.6rem;
    }

    .used-by-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #172033;
    }

    .group-stack {
      display: grid;
      gap: 0.7rem;
    }

    .group {
      display: grid;
      gap: 0.35rem;
    }

    .group-title {
      color: #435066;
      font-size: 0.82rem;
      font-weight: 700;
    }

    .group-title[hidden] {
      display: none;
    }

    .relationship-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.3rem;
    }

    .relationship-item {
      color: #172033;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .relationship-arrow {
      color: #5f6876;
      margin-right: 0.35rem;
    }
  `}constructor(){super(),this.open=!1,this.item=void 0,this.check=void 0,this.dependents=[],this.relationshipModel=void 0,this.errorMessage="",this.isChecking=!1,this.isDeleting=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal(),this.updateComplete.then(()=>this.focusCancelAction());return}!this.open&&i.open&&i.close()}}close(){this.isDeleting||this.dispatchEvent(new CustomEvent("close-delete-dialog"))}onCancel(e){e.preventDefault(),this.close()}onKeyDown(e){if(e.key!=="Enter"||this.isChecking)return;const i=e.target;if(!(i&&(i.tagName==="UUI-BUTTON"||i.closest("uui-button")))){if(e.preventDefault(),this.check?.canDelete){this.confirmDelete();return}this.close()}}confirmDelete(){this.deleteDisabled||this.dispatchEvent(new CustomEvent("confirm-delete"))}get deleteDisabled(){return this.isChecking||this.isDeleting||!this.check?.canDelete}get headline(){const e=this.item?.path??this.check?.tokenPath??"token";return this.check&&!this.check.canDelete?`Cannot delete "${e}"`:`Delete "${e}"?`}get hasRelationships(){return(this.relationshipModel?.totalCount??0)>0||this.dependents.length>0}renderBody(){const e="token",i=this.getRelationshipSummary();return this.isChecking?a`
        <div class="body">
          <p>Checking usage.</p>
          <uui-loader-bar></uui-loader-bar>
        </div>
      `:this.check?this.check.canDelete?a`
        <div class="body">
          <p>This ${e} will be permanently removed from the theme.</p>
        </div>
      `:this.hasRelationships?a`
        <div class="body body--blocked">
          <p>
            This ${e} is still used by ${i}.
          </p>
          ${this.renderUsedBy()}
          <p>Update these tokens before you delete.</p>
        </div>
      `:a`
      <div class="body">
        <p>${this.check.message??"This primitive cannot be deleted."}</p>
      </div>
    `:a`
        <div class="body">
          <p>Delete details are unavailable right now.</p>
        </div>
      `}render(){return this.open?a`
      <dialog @cancel=${e=>this.onCancel(e)} @keydown=${e=>this.onKeyDown(e)}>
        <uui-dialog-layout headline=${this.headline}>
          ${this.errorMessage?a`<uui-alert color="danger">${this.errorMessage}</uui-alert>`:d}
          ${this.renderBody()}
          <uui-button id="delete-dialog-cancel" slot="actions" look="secondary" @click=${()=>this.close()}>
            Cancel
          </uui-button>
          ${this.check?.canDelete?a`
                <uui-button
                  slot="actions"
                  look="primary"
                  color="danger"
                  label=${this.isDeleting?"Deleting":"Delete"}
                  ?disabled=${this.deleteDisabled}
                  @click=${()=>this.confirmDelete()}>
                  ${this.isDeleting?"Deleting...":"Delete"}
                </uui-button>
              `:d}
        </uui-dialog-layout>
      </dialog>
    `:d}renderUsedBy(){const e=this.getGroupedRelationships();if(e.length===0)return d;const i=e.length>1;return a`
      <section class="used-by" aria-label="Used by">
        <div class="group-stack">
          ${e.map(r=>a`
            <div class="group">
              <div class="group-title" ?hidden=${!i}>${r.label}</div>
              <ul class="relationship-list">
                ${r.nodes.map(n=>this.renderRelationshipItem(n))}
              </ul>
            </div>
          `)}
        </div>
      </section>
    `}renderRelationshipItem(e){return a`
      <li class="relationship-item">
        <span class="relationship-arrow" aria-hidden="true">&#8594;</span> ${e.path}
      </li>
    `}getRelationshipSummary(){const e=this.getGroupedRelationships(),i=e.reduce((n,s)=>n+s.nodes.length,0);if(i===0)return"other tokens";const r=e[0];if(e.length===1){const n=i===1?r.label.replace(/s$/u,"").toLowerCase():r.label.toLowerCase();return`${i} ${n}`}return`${i} tokens`}getGroupedRelationships(){const e=new Map,i=(r,n)=>{const s=e.get(r.key)??{key:r.key,label:r.label,nodes:[]};s.nodes.some(l=>l.path===n.path)||s.nodes.push(n),e.set(r.key,s)};for(const r of this.relationshipModel?.directGroups??[])for(const n of r.nodes)i(r,n);for(const r of this.relationshipModel?.indirectGroups??[])for(const n of r.nodes)i(r,n);return e.size===0&&this.dependents.length>0&&e.set("semantic",{key:"semantic",label:"Semantic tokens",nodes:this.dependents.map(r=>({path:r,label:r,category:"Semantic token"}))}),[...e.values()].map(r=>({...r,nodes:[...r.nodes].sort((n,s)=>n.path.localeCompare(s.path,void 0,{sensitivity:"base",numeric:!0}))}))}focusCancelAction(){this.renderRoot.querySelector("#delete-dialog-cancel")?.focus()}}customElements.define("theme-primitive-delete-dialog",Xt);class Yt extends y{static{this.properties={open:{type:Boolean,reflect:!0},dependents:{attribute:!1},path:{type:String},isSaving:{type:Boolean}}}static{this.styles=o`
    :host {
      display: contents;
    }

    dialog {
      width: min(36rem, calc(100vw - 2rem));
      max-width: 100%;
      max-height: calc(100vh - 2rem);
      padding: 0;
      border: 0;
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 1.5rem 3rem rgba(23, 32, 51, 0.24);
    }

    dialog::backdrop {
      background: rgba(23, 32, 51, 0.48);
    }

    .body {
      display: grid;
      gap: 0.75rem;
    }

    p {
      margin: 0;
      line-height: 1.5;
    }

    ul {
      margin: 0;
      padding-left: 1.25rem;
      display: grid;
      gap: 0.35rem;
    }
  `}constructor(){super(),this.open=!1,this.dependents=[],this.path="",this.isSaving=!1}updated(e){if(!e.has("open"))return;const i=this.renderRoot.querySelector("dialog");if(i){if(this.open&&!i.open){i.showModal();return}!this.open&&i.open&&i.close()}}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-rename-dialog"))}render(){return this.open?a`
      <dialog @cancel=${e=>{e.preventDefault(),this.close()}}>
        <uui-dialog-layout headline="Rename primitive?">
          <div class="body">
            <p>This primitive is used by:</p>
            <ul>
              ${this.dependents.map(e=>a`<li>${e}</li>`)}
            </ul>
            <p>Renaming it will update those references to use <strong>${this.path}</strong>.</p>
          </div>
          <uui-button
            slot="actions"
            look="secondary"
            ?disabled=${this.isSaving}
            @click=${()=>this.close()}>
            Cancel
          </uui-button>
          <uui-button
            slot="actions"
            look="primary"
            color="positive"
            ?disabled=${this.isSaving}
            @click=${()=>this.dispatchEvent(new CustomEvent("confirm-rename"))}>
            ${this.isSaving?"Saving...":"Rename and update references"}
          </uui-button>
        </uui-dialog-layout>
      </dialog>
    `:d}}customElements.define("theme-primitive-rename-dialog",Yt);function k(t){return t.split(".").map(e=>e.replace(/([A-Z])/g," $1").replace(/^\w/,i=>i.toUpperCase())).join(" ")}function Zt(t){return t.replace(":root","").replace(/[{}]/g,"").trim()}function Qt(t){return new Date(t).toLocaleString()}class ei extends y{static{this.properties={draftCss:{type:String}}}static{this.styles=o`
    :host {
      display: block;
    }

    .preview {
      display: grid;
      gap: 1rem;
      padding: 1.25rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      background: var(--surface-card-background, var(--semantic-surface-card-background, #ffffff));
      color: var(--semantic-text-default, #172033);
    }

    .primary-button,
    .secondary-button,
    .input {
      font: inherit;
      border-radius: 0.5rem;
      padding: 0.75rem 1rem;
    }

    .primary-button {
      border: 0;
      background: var(--button-primary-background, var(--semantic-action-primary-background, #0055ff));
      color: var(--button-primary-text, var(--semantic-action-primary-foreground, #ffffff));
    }

    .secondary-button {
      border: 1px solid var(--button-secondary-border, var(--semantic-action-primary-background, #0055ff));
      background: transparent;
      color: var(--button-secondary-text, var(--semantic-action-primary-background, #0055ff));
    }

    .card,
    .alert {
      padding: 1rem;
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
    }

    .alert {
      border-color: var(--alert-border, var(--semantic-action-primary-background, #0055ff));
    }
  `}constructor(){super(),this.draftCss=""}render(){return a`
      <div class="preview" style=${Zt(this.draftCss)}>
        <div>
          <h2>Heading preview</h2>
          <p>
            Paragraph preview. <a href="/">Link preview</a>
          </p>
        </div>
        <div>
          <button class="primary-button" type="button">Primary button</button>
          <button class="secondary-button" type="button">Secondary button</button>
        </div>
        <div class="card">Card preview content.</div>
        <label>
          Form input
          <input class="input" type="text" value="Preview input" />
        </label>
        <div class="alert">Alert preview.</div>
      </div>
    `}}customElements.define("theme-style-preview",ei);class ti extends y{static{this.properties={json:{type:String}}}static{this.styles=o`
    :host {
      display: block;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .file-input {
      display: block;
      margin-bottom: 1rem;
    }
  `}constructor(){super(),this.json="{}"}onInput(e){const i=e.target;this.json=i.value,this.dispatchEvent(new CustomEvent("json-change",{detail:this.json}))}async onFileChange(e){const r=e.target.files?.[0];r&&(this.json=await r.text(),this.dispatchEvent(new CustomEvent("json-change",{detail:this.json})))}render(){return a`
      <div class="actions">
        <uui-button look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("import-json"))}>
          Import JSON
        </uui-button>
        <uui-button look="secondary" @click=${()=>this.dispatchEvent(new CustomEvent("export-json"))}>
          Export JSON
        </uui-button>
      </div>
      <input class="file-input" type="file" accept="application/json" @change=${this.onFileChange} />
      <uui-textarea .value=${this.json} rows="20" @input=${this.onInput}></uui-textarea>
    `}}customElements.define("token-json-import-export",ti);function L(t){return a`<span class="primitive-preview primitive-preview--color" aria-hidden="true" style=${`--swatch:${t}`}></span>`}function ii(){return a`
    <span class="primitive-preview primitive-preview--stack" style="font-size:24px" aria-hidden="true">
    ↔
    </span>
  `}function ri(t,e){return a`
    <span class="primitive-preview primitive-preview--duration" aria-hidden="true">
      <span class="primitive-preview__glyph">
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="0.5">
          <circle cx="6" cy="6.5" r="3.25"></circle>
          <path d="M6 1.5v1.5"></path>
          <path d="M6 6.5 7.8 5.2"></path>
        </svg>
      </span>
    </span>
  `}function ai(t){return a`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--family" style=${Ye(t)}>Ag</span>
    </span>
  `}function ni(t){const e=si(t);return a`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--weight" style=${`font-weight:${e}`}>Aa</span>
    </span>
  `}function si(t){const e=Number.parseInt(t,10);return Number.isInteger(e)&&e>=1&&e<=1e3?String(e):"400"}function oi(t){return a`
    <span class="primitive-preview primitive-preview--stack" aria-hidden="true">
      <span class="primitive-preview__sample primitive-preview__sample--number">_</span>
    </span>
  `}const li="/App_Plugins/ThemeWorkbench/assets/token-kind-primitive.svg",ui="/App_Plugins/ThemeWorkbench/assets/token-kind-semantic.svg";class di extends y{constructor(){super(),this.onDocumentPointerDown=e=>{if(!this.createMenuOpen)return;e.composedPath().some(n=>n===this||n instanceof Element&&!!n.closest?.(".create-wrap"))||this.closeCreateMenu()},this.items=[],this.isLoading=!1,this.errorMessage="",this.searchTerm="",this.kindFilter="all",this.categoryFilter="all",this.sortColumn="name",this.sortDirection="asc",this.hasActiveSort=!1,this.createMenuOpen=!1,this.createMenuFocusIndex=-1}static{this.properties={items:{attribute:!1},isLoading:{type:Boolean},errorMessage:{type:String},searchTerm:{state:!0},kindFilter:{state:!0},categoryFilter:{state:!0},sortColumn:{state:!0},sortDirection:{state:!0},hasActiveSort:{state:!0},createMenuOpen:{state:!0},createMenuFocusIndex:{state:!0}}}static{this.styles=o`
    :host {
      display: block;
    }

    .stack {
      display: grid;
      gap: 1rem;
    }

    .toolbar {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) 9rem 12rem;
      gap: 1rem;
      align-items: center;
    }

    .create-wrap {
      position: relative;
      justify-self: start;
      z-index: 20;
    }

    .create-button {
      min-width: 8rem;
    }

    .create-button__content {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .create-button__chevron {
      width: 0.875rem;
      height: 0.875rem;
      display: inline-flex;
      flex: 0 0 auto;
    }

    .create-button__chevron svg {
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
      transition: transform 100ms cubic-bezier(0.1, 0, 0.9, 1);
      width: 100%;
      height: 100%;
    }

    .create-button[aria-expanded="true"] .create-button__chevron svg {
      transform: rotate(0deg);
    }

    .create-menu {
      position: absolute;
      top: calc(100% + 0.35rem);
      left: 0;
      z-index: 1000;
      min-width: 12rem;
      padding: 0.35rem;
      border: 1px solid #d8d7d9;
      border-radius: 0.375rem;
      background: #fff;
      box-shadow: 0 8px 20px rgba(23, 32, 51, 0.08);
    }

    .create-menu button {
      width: 100%;
      padding: 0.6rem 0.75rem;
      border: 0;
      border-radius: 0.25rem;
      background: transparent;
      color: #172033;
      text-align: left;
      cursor: pointer;
      font: inherit;
    }

    .create-menu button:hover,
    .create-menu button:focus-visible {
      background: #f6f7f9;
      outline: none;
    }

    .filter-group {
      display: inline-grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      align-items: stretch;
      width: 100%;
      border: 1px solid #d8d7d9;
      border-radius: 0.25rem;
      background: #fff;
      overflow: hidden;
    }

    .control {
      min-width: 0;
    }

    .collection-box {
      overflow: hidden;
      --uui-box-default-padding: 0;
    }

    uui-input,
    uui-select {
      height: 100%;
      width: 100%;
      --uui-color-border-standalone: transparent;
      --uui-select-border-color: transparent;
      --uui-input-border-color: transparent;
      --uui-color-border-emphasis: transparent;
    }

    uui-input::part(input),
    uui-select::part(select) {
      border: 0;
      border-radius: 0;
      background: #fff;
      min-height: 2.5rem;
      box-shadow: none;
    }

    .table-wrap {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }

    th,
    td {
      padding: 0 1rem;
      border-top: 1px solid #eceef2;
      vertical-align: middle;
      text-align: left;
      font-size: 1rem;
      height: 52px;
    }

    tbody tr:first-child td {
      border-top: 0;
    }

    tbody tr {
      cursor: pointer;
    }

    tbody tr:hover td,
    tbody tr:focus-within td {
      background: #fbfcfd;
    }

    tbody tr:focus-visible {
      outline: 2px solid var(--uui-color-interactive-emphasis, #2152a3);
      outline-offset: -2px;
    }

    th {
      color: #172033;
      background: #f6f7f9;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      white-space: nowrap;
      padding: 0 15px;
    }

    th.preview-column {
      width: 4.25rem;
    }

    th.name-column {
      width: 24%;
    }

    th.type-column {
      width: 13rem;
    }

    th.value-column {
      width: auto;
    }

    th.usage-column {
      width: 9.5rem;
    }

    th.actions-column {
      width: 4.75rem;
      text-align: right;
    }

    .sort-button {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 15px 3px;
      border: 0;
      background: none;
      color: #060606;
      font-size: 14px;
      font-weight: 700;
      font-family: arial, sans-serif;
      cursor: pointer;
      width: 100%;
      justify-content: space-between;
    }

    .sort-indicator {
      color: #060606;
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
    }

    .preview-cell,
    .name-cell,
    .type-cell,
    .value-cell,
    .usage-cell {
      min-width: 0;
    }

    .token-name {
      display: grid;
      gap: 0;
    }

    .token-name__path {
      color: #060606;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 19px;
      overflow-wrap: anywhere;
    }

    .type-inline {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }

    .type-icon {
      width: 1rem;
      height: 1rem;
      flex: 0 0 auto;
      display: block;
    }

    .type-copy {
      color: #172033;
      font-size: 0.875rem;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .value-wrap {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
      width: 100%;
    }

    .preview-wrap {
      flex: 0 0 auto;
      width: 2.8125rem;
      height: 2.8125rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .value-copy {
      flex: 1 1 auto;
      min-width: 0;
    }

    .value-text {
      display: block;
      min-width: 0;
      color: #060606;
      font-family: "Lato", "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 21px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: normal;
    }

    .reference {
      color: #5f6876;
    }

    .primitive-preview {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .primitive-preview--color {
      width: 36px;
      height: 36px;
      border-radius: 9999px;
      border: 1px solid #c9ced8;
      background: var(--swatch, transparent);
    }

    .primitive-preview--stack {
      display: grid;
      align-content: center;
      justify-items: center;
      gap: 0.1rem;
      color: #172033;
      text-align: center;
      line-height: 1.15;
    }

    .primitive-preview__sample {
      font-size: 1.5rem;
      line-height: 1.15;
    }

    .primitive-preview__sample--number {
      font-size: 1rem;
      font-weight: 700;
    }

    .primitive-preview--duration {
      gap: 0.3rem;
      color: #172033;
      justify-content: flex-start;
      font-size: 0.9rem;
      line-height: 1.15;
      white-space: nowrap;
    }

    .primitive-preview__glyph {
      width: 2.5rem;
      height: 2.5rem;
      color: #5f6876;
    }

    .primitive-preview--dimension,
    .primitive-preview--shadow,
    .primitive-preview--border,
    .primitive-preview--typography {
      justify-content: center;
    }

    .primitive-preview__shadow-tile,
    .primitive-preview__border-tile {
      width: 2rem;
      height: 2rem;
      border-radius: 0.5rem;
      background: #ffffff;
      box-sizing: border-box;
    }

    .primitive-preview__shadow-tile {
      border: 1px solid #d8dbe1;
    }

    .primitive-preview__typography-sample {
      font-size: 1.4rem;
      line-height: 1.15;
      color: #172033;
    }

    .semantic-indicator {
      color: #5f6876;
      font-size: 1rem;
      line-height: 1;
    }

    .usage-wrap {
      display: inline-flex;
      align-items: center;
      min-width: 0;
    }

    .relationship-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 1.75rem;
      padding: 0.2rem 0.65rem;
      border: 1px solid transparent;
      border-radius: 999px;
      background: #f3f5f8;
      color: #435066;
      font-size: 0.78rem;
      font-weight: 700;
      line-height: 1.2;
      white-space: nowrap;
    }

    button.relationship-chip {
      cursor: pointer;
      font: inherit;
    }

    button.relationship-chip:hover,
    button.relationship-chip:focus-visible {
      border-color: #c9d2df;
      background: #edf2f8;
      color: #172033;
      outline: none;
    }

    .action-bar {
      display: flex;
      align-items: center;
      justify-content: end;
      gap: 0.125rem;
      width: 100%;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    tbody tr:hover .action-bar,
    tbody tr:focus-within .action-bar {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .action-button {
      --uui-button-padding-left-factor: 0.5;
      --uui-button-padding-right-factor: 0.5;
      min-width: 2rem;
    }

    .action-icon {
      width: 1rem;
      height: 1rem;
      display: inline-block;
    }

    .actions {
      display: flex;
      justify-content: end;
      align-items: center;
      min-width: 4.75rem;
    }

    .state {
      display: grid;
      gap: 0.75rem;
      padding: 1.5rem;
      justify-items: start;
    }

    .state-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      color: #172033;
    }

    .state-copy {
      margin: 0;
      color: #5f6876;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 900px) {
      .toolbar {
        grid-template-columns: 1fr;
      }

      .filter-group {
        width: 100%;
      }

      th,
      td {
        padding: 0.65rem 0.75rem;
      }
    }
  `}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.onDocumentPointerDown)}disconnectedCallback(){document.removeEventListener("pointerdown",this.onDocumentPointerDown),super.disconnectedCallback()}updated(e){e.has("createMenuOpen")&&this.createMenuOpen&&this.updateComplete.then(()=>this.focusCreateMenuItem(this.createMenuFocusIndex>=0?this.createMenuFocusIndex:0))}emit(e,i){this.dispatchEvent(new CustomEvent(e,{detail:i}))}openEdit(e){this.emit("edit-token",e)}openDelete(e,i){e.stopPropagation(),i.kind==="primitive"&&i.primitive&&this.emit("delete-primitive",i.primitive)}openRelationships(e,i){e.stopPropagation(),this.emit("open-token-relationships",{item:i,origin:e.currentTarget instanceof HTMLElement?e.currentTarget:null})}onRowKeyDown(e,i){e.target===e.currentTarget&&(e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),this.openEdit(i)))}onSearchInput(e){this.searchTerm=e.target.value}onTypeFilterChange(e){this.kindFilter=e.target.value}onCategoryFilterChange(e){this.categoryFilter=e.target.value}clearSearch(){this.searchTerm="",this.kindFilter="all",this.categoryFilter="all"}toggleSort(e){if(this.sortColumn===e){this.sortDirection=this.hasActiveSort&&this.sortDirection==="asc"?"desc":"asc",this.hasActiveSort=!0;return}this.sortColumn=e,this.sortDirection="asc",this.hasActiveSort=!0}toggleCreateMenu(){if(this.createMenuOpen){this.closeCreateMenu();return}this.openCreateMenu(0)}closeCreateMenu(){this.createMenuOpen=!1,this.createMenuFocusIndex=-1}openCreateMenu(e=0){this.createMenuOpen=!0,this.createMenuFocusIndex=e}createPrimitive(){this.closeCreateMenu(),this.emit("add-primitive"),this.focusCreateButton()}createSemantic(){this.closeCreateMenu(),this.emit("add-semantic"),this.focusCreateButton()}get filteredItems(){const e=this.searchTerm.trim().toLowerCase();return this.items.filter(i=>this.kindFilter==="primitive"&&i.kind!=="primitive"||this.kindFilter==="semantic"&&i.kind!=="semantic"||this.categoryFilter!=="all"&&i.tokenType!==this.categoryFilter?!1:e?[i.label,i.path,i.kind,i.tokenTypeLabel,i.value,i.resolvedValue,i.dependencies.join(" ")].join(" ").toLowerCase().includes(e):!0)}get visibleItems(){const e=[...this.filteredItems];return this.hasActiveSort&&e.sort((i,r)=>this.compareItems(i,r)),e}compareItems(e,i){const r=this.sortDirection==="asc"?1:-1;switch(this.sortColumn){case"type":return r*D(e.tokenTypeLabel,i.tokenTypeLabel,e.path,i.path);case"value":return r*D(V(e),V(i),e.path,i.path);case"relationships":return r*hi(e,i);default:return r*D(e.path,i.path,e.label,i.label)}}renderPreview(e){if(e.kind==="semantic")return mi(e.resolvedValue)?L(e.resolvedValue):a`<span class="semantic-indicator" aria-hidden="true">&#8599;</span>`;const i=e.primitive;return i?i.type==="fontWeight"?ni(i.value):i.type==="fontFamily"?ai(i.value):i.type==="number"?oi(i.value):i.type==="duration"?ri(i.value,i.unit):i.type==="dimension"?ii():i.type==="shadow"?de(i.shadow):i.type==="border"?me(i.border,i.resolvedValue):i.type==="typography"?ye(i.typography,i.resolvedValue):L(i.value):d}renderType(e){const i=e.kind==="primitive"?li:ui,r=e.kind==="primitive"?"Primitive token":"Semantic token";return a`
      <div class="type-inline" title=${`${r}: ${e.tokenTypeLabel}`}>
        <img class="type-icon" src=${i} alt="" aria-hidden="true" />
        <span class="type-copy">${e.tokenTypeLabel}</span>
      </div>
    `}renderStatus(e){const i=e.usageCount??0;return i===0?a`
        <div class="usage-wrap">
          <span class="relationship-chip">Unused</span>
        </div>
      `:a`
      <div class="usage-wrap">
        <button
          class="relationship-chip"
          type="button"
          title=${`Show tokens that use ${e.path}`}
          aria-label=${`Show ${i} token${i===1?"":"s"} using ${e.path}`}
          @click=${r=>this.openRelationships(r,e)}
          @keydown=${r=>r.stopPropagation()}>
          Used by ${i}
        </button>
      </div>
    `}renderActions(e){return e.kind!=="primitive"?a`<div class="actions"></div>`:a`
      <uui-action-bar class="action-bar">
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Edit token"
          title="Edit"
          aria-label="Edit token"
          @click=${i=>{i.stopPropagation(),this.openEdit(e)}}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-edit" aria-hidden="true"></uui-icon>
        </uui-button>
        <uui-button
          class="action-button"
          look="secondary"
          compact
          label="Delete token"
          title="Delete"
          aria-label="Delete token"
          @click=${i=>this.openDelete(i,e)}
          @keydown=${i=>i.stopPropagation()}>
          <uui-icon class="action-icon" name="icon-remove" aria-hidden="true"></uui-icon>
        </uui-button>
      </uui-action-bar>
    `}renderSortHeader(e,i,r){const n=this.hasActiveSort&&this.sortColumn===i,s=n?this.sortDirection==="asc"?"ascending":"descending":"none";return a`
      <th class=${r} scope="col" aria-sort=${s}>
        <button class="sort-button" type="button" @click=${()=>this.toggleSort(i)}>
          <span>${e}</span>
          <span class="sort-indicator" aria-hidden="true">${pi(n?this.sortDirection:null)}</span>
          <span class="sr-only">Sort by ${e}. Current order ${s}.</span>
        </button>
      </th>
    `}renderToolbar(){const e=[{name:"All",value:"all",selected:this.kindFilter==="all"},{name:"Primitive",value:"primitive",selected:this.kindFilter==="primitive"},{name:"Semantic",value:"semantic",selected:this.kindFilter==="semantic"}],i=[{name:"All",value:"all",selected:this.categoryFilter==="all"},{name:"Color",value:"color",selected:this.categoryFilter==="color"},{name:"Typography",value:"typography",selected:this.categoryFilter==="typography"},{name:"Shadow",value:"shadow",selected:this.categoryFilter==="shadow"},{name:"Border",value:"border",selected:this.categoryFilter==="border"},{name:"Dimension",value:"dimension",selected:this.categoryFilter==="dimension"},{name:"Duration",value:"duration",selected:this.categoryFilter==="duration"},{name:"Number",value:"number",selected:this.categoryFilter==="number"},{name:"Font Family",value:"fontFamily",selected:this.categoryFilter==="fontFamily"},{name:"Font Weight",value:"fontWeight",selected:this.categoryFilter==="fontWeight"}];return a`
      <div class="toolbar">
        <div class="create-wrap">
          <uui-button
            id="token-create-button"
            class="create-button"
            look="outline"
            aria-haspopup="menu"
            aria-expanded=${this.createMenuOpen?"true":"false"}
            aria-controls="token-create-menu"
            @click=${()=>this.toggleCreateMenu()}
            @keydown=${r=>this.onCreateButtonKeyDown(r)}>
            <span class="create-button__content">
              <span>Create</span>
              <span class="create-button__chevron" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m4 9 8 8 8-8"></path>
                </svg>
              </span>
            </span>
          </uui-button>
          ${this.createMenuOpen?a`
            <div
              id="token-create-menu"
              class="create-menu"
              role="menu"
              aria-labelledby="token-create-button"
              @keydown=${r=>this.onCreateMenuKeyDown(r)}>
              <button
                type="button"
                role="menuitem"
                tabindex=${this.createMenuFocusIndex===0?"0":"-1"}
                @click=${()=>this.createPrimitive()}>
                Primitive token
              </button>
              <button
                type="button"
                role="menuitem"
                tabindex=${this.createMenuFocusIndex===1?"0":"-1"}
                @click=${()=>this.createSemantic()}>
                Semantic token
              </button>
            </div>
          `:d}
        </div>
        <div class="filter-group">
          <div class="control">
            <uui-input
              id="token-search"
              type="search"
              label="Filter tokens"
              placeholder="Type to filter..."
              .value=${this.searchTerm}
              @input=${r=>this.onSearchInput(r)}>
            </uui-input>
          </div>
        </div>
        <div class="control">
          <uui-select
            id="token-kind-filter"
            label="Filter by token type"
            .options=${e}
            @change=${r=>this.onTypeFilterChange(r)}>
          </uui-select>
        </div>
        <div class="control">
          <uui-select
            id="token-category-filter"
            label="Filter by category"
            .options=${i}
            @change=${r=>this.onCategoryFilterChange(r)}>
          </uui-select>
        </div>
      </div>
    `}renderEmptyState(){return a`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens yet.</p>
          <p class="state-copy">Create a primitive token or add a semantic token.</p>
        </div>
      </uui-box>
    `}renderNoResultsState(){return a`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">No tokens match your search.</p>
          <uui-button look="secondary" @click=${()=>this.clearSearch()}>
            Clear search
          </uui-button>
        </div>
      </uui-box>
    `}renderErrorState(){return a`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-title">Could not load tokens.</p>
          <uui-button look="secondary" @click=${()=>this.emit("retry-load")}>
            Retry
          </uui-button>
        </div>
      </uui-box>
    `}renderLoadingState(){return a`
      <uui-box class="collection-box">
        <div class="state">
          <p class="state-copy">Loading tokens...</p>
        </div>
      </uui-box>
    `}renderTable(){return a`
      <uui-box class="collection-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th class="preview-column" scope="col"><span class="sr-only">Preview</span></th>
                ${this.renderSortHeader("Name","name","name-column")}
                ${this.renderSortHeader("Type","type","type-column")}
                ${this.renderSortHeader("Value","value","value-column")}
                ${this.renderSortHeader("Relationships","relationships","usage-column")}
                <th class="actions-column" scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              ${this.visibleItems.map(e=>a`
                <tr
                  tabindex="0"
                  @click=${()=>this.openEdit(e)}
                  @keydown=${i=>this.onRowKeyDown(i,e)}>
                  <td class="preview-cell">
                    <div class="preview-wrap">${this.renderPreview(e)}</div>
                  </td>
                  <td class="name-cell">
                    <div class="token-name">
                      <div class="token-name__path">${e.path}</div>
                    </div>
                  </td>
                  <td class="type-cell">${this.renderType(e)}</td>
                  <td class="value-cell">
                    <div class="value-wrap">
                      <div class="value-copy">
                        <span class="value-text">${ci(e)}</span>
                      </div>
                    </div>
                  </td>
                  <td class="usage-cell">${this.renderStatus(e)}</td>
                  <td><div class="actions">${this.renderActions(e)}</div></td>
                </tr>
              `)}
            </tbody>
          </table>
        </div>
      </uui-box>
    `}render(){return a`
      <div class="stack">
        ${this.renderToolbar()}
        ${this.isLoading?this.renderLoadingState():this.errorMessage?this.renderErrorState():this.items.length===0?this.renderEmptyState():this.visibleItems.length===0?this.renderNoResultsState():this.renderTable()}
      </div>
    `}onCreateButtonKeyDown(e){if(e.key==="ArrowDown"||e.key==="Enter"||e.key===" "){e.preventDefault(),this.openCreateMenu(0);return}e.key==="ArrowUp"&&(e.preventDefault(),this.openCreateMenu(1))}onCreateMenuKeyDown(e){if(this.createMenuOpen){if(e.key==="Escape"){e.preventDefault(),this.closeCreateMenu(),this.focusCreateButton();return}if(e.key==="ArrowDown"){e.preventDefault(),this.moveCreateMenuFocus(1);return}if(e.key==="ArrowUp"){e.preventDefault(),this.moveCreateMenuFocus(-1);return}if(e.key==="Home"){e.preventDefault(),this.focusCreateMenuItem(0);return}e.key==="End"&&(e.preventDefault(),this.focusCreateMenuItem(1))}}moveCreateMenuFocus(e){const r=this.createMenuFocusIndex<0?0:(this.createMenuFocusIndex+e+2)%2;this.focusCreateMenuItem(r)}focusCreateMenuItem(e){this.createMenuFocusIndex=e,this.getCreateMenuItems()[e]?.focus()}focusCreateButton(){this.renderRoot.querySelector("#token-create-button")?.focus()}getCreateMenuItems(){return Array.from(this.renderRoot.querySelectorAll(".create-menu button[role='menuitem']"))}}customElements.define("theme-token-list",di);function ci(t){return t.kind==="semantic"?a`<span class="reference">&#8594;</span> ${Ee(t.value)}`:V(t)}function Ee(t){const e=t.match(/^\{([^}]+)\}$/);return e?e[1]:t}function V(t){if(t.kind==="semantic")return Ee(t.value);const e=t.primitive;return e?e.type==="shadow"?e.value:e.type==="border"?e.resolvedValue||e.value:e.type==="typography"?e.value:(e.type==="duration"||e.type==="dimension")&&e.unit?`${e.value}${e.unit}`:e.value:t.value}function D(t,e,i,r){const n=t.localeCompare(e,void 0,{sensitivity:"base",numeric:!0});return n!==0?n:i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0})}function hi(t,e){const i=t.usageCount??0,r=e.usageCount??0;return i!==r?r-i:D(t.path,e.path,t.label,e.label)}function pi(t){return t==="asc"?a`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 5 6 2.5 8.5 5"></path>
      </svg>
    `:t==="desc"?a`
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3.5 7 6 9.5 8.5 7"></path>
      </svg>
    `:a`
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.4">
      <path d="M4.5 4 6 2.5 7.5 4"></path>
      <path d="M4.5 8 6 9.5 7.5 8"></path>
    </svg>
  `}function mi(t){return/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(t.trim())}function Fe(t){return t.trim().toLowerCase().split(".").map(e=>e.trim().replace(/[^a-z0-9]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")).filter(e=>!!e).join(".")}function W(t){const e=Fe(t);return e?`semantic.${e}`:""}function fi(t){return t.startsWith("semantic.")?t.slice(9):t}function gi(t){if(t.length<2)return"Semantic alias must be at least 2 characters.";const e=t.split(".");if(e.length===0)return"Semantic alias is invalid.";for(const i of e){if(i.length<2)return"Each semantic segment must be at least 2 characters.";if(!/^[a-z]/.test(i))return"Each semantic segment must start with a letter.";if(!/^[a-z0-9-]+$/.test(i))return"Semantic aliases can only use lowercase letters, numbers, hyphens and dots.";if(/--/.test(i))return"Semantic aliases cannot contain repeated hyphens.";if(!/[a-z0-9]$/.test(i))return"Each semantic segment must end with a letter or number."}return""}function vi(t){const e=Fe(t),i=e?`semantic.${e}`:"";return t.trim()?{alias:e,path:i,errorMessage:gi(e)}:{alias:e,path:i,errorMessage:"Semantic name is required."}}class yi extends y{static{this.properties={open:{type:Boolean,reflect:!0},title:{type:String},model:{attribute:!1},sourceItems:{attribute:!1},existingPaths:{attribute:!1},errorMessage:{type:String},isSaving:{type:Boolean},embedded:{type:Boolean},relationshipModel:{attribute:!1},focusRelationships:{type:Boolean},labelError:{state:!0},sourceError:{state:!0},hasSubmitted:{state:!0},touchedFields:{state:!0}}}static{this.styles=[ee,Z,Q,o`
      .label-input,
      .source-select {
        width: 100%;
      }

      .relationship-stack {
        display: grid;
        gap: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #eceef2;
      }

      .relationship-summary {
        display: grid;
        gap: 0.35rem;
      }

      .relationship-summary__title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: #172033;
      }

      .relationship-summary__value {
        margin: 0;
        color: #435066;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .relationship-summary__arrow {
        color: #5f6876;
      }
    `]}constructor(){super(),this.open=!1,this.title="Add Semantic Token",this.model=bi(),this.sourceItems=[],this.existingPaths=[],this.errorMessage="",this.isSaving=!1,this.embedded=!1,this.relationshipModel=void 0,this.focusRelationships=!1,this.labelError="",this.sourceError="",this.hasSubmitted=!1,this.touchedFields=j()}updated(e){e.has("open")&&this.open&&(this.labelError="",this.sourceError="",this.hasSubmitted=!1,this.touchedFields=j())}get isEditMode(){return!!this.model.originalPath?.trim()}get availableSources(){const e=this.model.originalPath?.trim();return this.sourceItems.filter(i=>i.tokenType===this.model.type).filter(i=>!e||i.path!==e).sort((i,r)=>i.kind!==r.kind?i.kind==="primitive"?-1:1:i.path.localeCompare(r.path,void 0,{sensitivity:"base",numeric:!0}))}get typeOptions(){return[m("Color","color",this.model.type),m("Dimension","dimension",this.model.type),m("Number","number",this.model.type),m("Duration","duration",this.model.type),m("Font Family","fontFamily",this.model.type),m("Font Weight","fontWeight",this.model.type),m("Shadow","shadow",this.model.type),m("Border","border",this.model.type),m("Typography","typography",this.model.type)]}get sourceOptions(){return[{name:"Select a source token",value:"",selected:!this.model.sourcePath},...this.availableSources.map(e=>({name:`${e.kind==="primitive"?"Primitive":"Semantic"} · ${e.path}`,value:e.path,selected:this.model.sourcePath===e.path}))]}onTypeChange(e){const i=e.target.value,n=this.sourceItems.filter(s=>s.tokenType===i).some(s=>s.path===this.model.sourcePath)?this.model.sourcePath:"";this.model={...this.model,type:i,sourcePath:n},this.updateFieldValidation("source")}onLabelInput(e){const i=e.currentTarget;this.model={...this.model,label:i.value,path:W(i.value)},this.updateFieldValidation("label")}onSourceChange(e){this.model={...this.model,sourcePath:e.target.value},this.updateFieldValidation("source")}onFieldBlur(e){this.touchedFields={...this.touchedFields,[e]:!0},this.validateField(e)}validateField(e){if(e==="label"){const r=vi(this.model.label);if(r.errorMessage){this.labelError=r.errorMessage;return}if(this.pathExists(r.path)){this.labelError="A semantic token with this alias already exists.";return}this.labelError="";return}if(!this.model.sourcePath){this.sourceError="Select a source token.";return}const i=this.availableSources.find(r=>r.path===this.model.sourcePath);this.sourceError=i?"":"Selected source token does not match the semantic type."}validateForm(){this.hasSubmitted=!0,this.validateField("label"),this.validateField("source");const e=this.labelError?"semantic-label":this.sourceError?"semantic-source":"";return e?(this.renderRoot.querySelector(`#${e}`)?.focus(),!1):!0}close(){this.isSaving||this.dispatchEvent(new CustomEvent("close-editor"))}save(){const e={...this.model,label:this.model.label.trim(),path:W(this.model.label),sourcePath:this.model.sourcePath.trim()};this.model=e,this.validateForm()&&this.dispatchEvent(new CustomEvent("save-semantic",{detail:this.model}))}renderTypeField(){return c({label:"Type",forId:"semantic-type",required:!0,content:a`
        <uui-select
          id="semantic-type"
          label="Semantic token type"
          .options=${this.typeOptions}
          ?disabled=${this.isEditMode}
          @change=${e=>this.onTypeChange(e)}>
        </uui-select>
      `})}renderSourceField(){return c({label:"Source token",forId:"semantic-source",required:!0,helpText:"Choose the token that provides the value. Semantic naming adds the meaning.",error:this.sourceError,content:a`
        <uui-select
          id="semantic-source"
          class="source-select"
          label="Source token"
          aria-invalid=${this.sourceError?"true":"false"}
          aria-describedby="semantic-source-error"
          .options=${this.sourceOptions}
          @change=${e=>this.onSourceChange(e)}
          @focusout=${()=>this.onFieldBlur("source")}>
        </uui-select>
      `})}renderNameField(){return c({label:"Name",forId:"semantic-label",required:!0,helpText:"Use dot-separated semantic meaning, for example surface.brand or text.default.",error:this.labelError,content:a`
        <uui-input
          class="label-input"
          id="semantic-label"
          .value=${this.model.label}
          aria-required="true"
          aria-invalid=${this.labelError?"true":"false"}
          aria-describedby="semantic-label-error"
          @input=${e=>this.onLabelInput(e)}
          @focusout=${()=>this.onFieldBlur("label")}>
          <uui-input-lock
            slot="append"
            name="path"
            label="semantic"
            .value=${fi(this.model.path)}
            auto-width
            locked
            readonly>
          </uui-input-lock>
        </uui-input>
      `})}renderRelationshipSummary(){return a`
      <div class="relationship-stack">
        <div class="relationship-summary">
          <p class="relationship-summary__title">Value</p>
          <p class="relationship-summary__value">
            <span class="relationship-summary__arrow">→</span>
            ${this.model.sourcePath||"No source token selected"}
          </p>
        </div>
        <theme-token-relationships
          heading="Used by"
          .model=${this.relationshipModel}
          .interactive=${!0}
          .autofocusSection=${this.focusRelationships}
          emptyMessage="No semantic tokens use this token yet.">
        </theme-token-relationships>
      </div>
    `}render(){if(!this.open)return a``;const e={title:this.title,errorMessage:this.errorMessage,isSaving:this.isSaving,onClose:()=>this.close(),onSave:()=>this.save(),body:a`
        ${this.renderTypeField()}
        ${this.renderSourceField()}
        ${this.renderNameField()}
        ${this.isEditMode?this.renderRelationshipSummary():a``}
      `};return this.embedded?R(e,!0):te(e)}pathExists(e){if(!e)return!1;const i=this.model.originalPath?.trim().toLowerCase()??"";return this.existingPaths.some(r=>{const n=r.trim().toLowerCase();return n===e.toLowerCase()&&n!==i})}updateFieldValidation(e){if(!this.shouldShowFieldError(e)){this.clearFieldError(e);return}this.validateField(e)}shouldShowFieldError(e){return this.hasSubmitted||this.touchedFields[e]}clearFieldError(e){if(e==="label"){this.labelError="";return}this.sourceError=""}}customElements.define("theme-semantic-editor",yi);function m(t,e,i){return{name:t,value:e,selected:i===e}}function bi(){return{type:"color",label:"",path:"",originalPath:"",sourcePath:""}}function j(){return{label:!1,source:!1}}const wi=/^themes\.[^.]+\.(semantic\..+)$/,$i=/^componentTokens\.(.+)$/;function Ce(t){const e=t.match(wi);if(e)return e[1];const i=t.match($i);return i?i[1]:t}function De(t,e,i,r){const n=xi(r),s=Si(t,i).filter(u=>u.startsWith("semantic.")),l=ki(s,n);return{rootPath:t,rootLabel:n.get(t)??k(t),rootCategory:"Semantic token",directCount:s.length,indirectCount:0,totalCount:s.length,directGroups:l,indirectGroups:[]}}function ki(t,e){return t.length===0?[]:[{key:"semantic",label:"Semantic tokens",nodes:t.map(r=>({path:r,label:e.get(r)??k(r),category:"Semantic token"}))}]}function Si(t,e){return Object.entries(e??{}).filter(([,i])=>i.includes(t)).map(([i])=>i).sort((i,r)=>i.localeCompare(r,void 0,{sensitivity:"base",numeric:!0}))}function xi(t){if(!t)return new Map;try{let e=function(n,s){for(const[l,u]of Object.entries(n)){if(!u||typeof u!="object"||Array.isArray(u))continue;const b=Ce(s?`${s}.${l}`:l);if("$type"in u&&"$value"in u){const I=u.$extensions?.themeWorkbench?.label;r.set(b,I||k(b));continue}e(u,b)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}const f="/umbraco/management/api/v1/theme-workbench";class Ei extends Error{constructor(e,i,r,n,s,l){super(e),this.name="ApiError",this.status=i,this.bodyText=r,this.url=n,this.method=s,this.requestBody=l}}async function Fi(t,e){if(t.ok)return await t.json();const i=await t.text();let r;if(i)try{r=JSON.parse(i)}catch{r=void 0}let n=U(r)??(t.statusText||"Request failed.");const s=Pi(i,e.requestBody),l=Ci(e);throw t.status===400&&l==="save"&&!n.trim()&&s?n=`A token with the alias "${s}" already exists.`:t.status===400&&l==="save"&&!U(r)?n="The token could not be saved. Check the highlighted fields.":t.status===409||/already exists/i.test(i)?n=s?`A token with the alias "${s}" already exists.`:"A token with this alias already exists.":t.status>=500&&(n=Di(l)),console.error("Theme Workbench API request failed.",{url:e.url,method:e.method,requestBody:e.requestBody,status:t.status,statusText:t.statusText,bodyText:i,responseData:r}),new Ei(n,t.status,i,e.url,e.method,e.requestBody)}function Ci(t){return t.method==="DELETE"&&t.url.includes("/foundation-primitives")?"delete":t.method==="POST"&&t.url.endsWith("/foundation-primitives")||t.method==="POST"&&t.url.endsWith("/semantic-tokens")?"save":t.method==="POST"&&t.url.endsWith("/import")?"import":t.method==="POST"&&t.url.endsWith("/publish")?"publish":"load"}function Di(t){switch(t){case"delete":return"The primitive could not be deleted because of a server error.";case"import":return"The token JSON could not be imported because of a server error.";case"publish":return"Generated CSS could not be published because of a server error.";case"load":return"The workbench request failed because of a server error.";default:return"The token could not be saved because of a server error."}}function U(t){const e=t?.message;if(typeof e=="string"&&e.trim())return e;const i=t?.detail;if(typeof i=="string"&&i.trim())return i;const r=t?.title;if(typeof r=="string"&&r.trim())return r}function Pi(t,e){if(!/already exists/i.test(t))return;const i=t.match(/[a-z-]+\.([a-z0-9.-]+)/i);if(i?.[1])return i[1];if(e)try{const r=JSON.parse(e);if(!r.path)return;const n=r.path.indexOf(".");return n>=0?r.path.slice(n+1):r.path}catch{return}}async function Pe(t){const i=await(await t.getContext(Ie))?.getLatestToken();return i?{Authorization:`Bearer ${i}`}:{}}async function w(t,e,i={}){const r=i.method??"GET",n=typeof i.body=="string"?i.body:void 0,s=await Pe(t),l=await fetch(e,{...i,credentials:"include",headers:{...s,...i.headers??{}}});return Fi(l,{url:e,method:r,requestBody:n})}const p={async getState(t){return w(t,`${f}/state`)},async savePrimitive(t,e){const i=JSON.stringify(e);return console.debug("Theme Workbench save request.",{url:`${f}/foundation-primitives`,method:"POST",payload:e}),w(t,`${f}/foundation-primitives`,{method:"POST",headers:{"Content-Type":"application/json"},body:i})},async saveSemantic(t,e){const i=JSON.stringify(e);return w(t,`${f}/semantic-tokens`,{method:"POST",headers:{"Content-Type":"application/json"},body:i})},async deletePrimitive(t,e){return w(t,`${f}/foundation-primitives?path=${encodeURIComponent(e)}`,{method:"DELETE"})},async getDeleteCheck(t,e){return w(t,`${f}/foundation-primitives/delete-check?path=${encodeURIComponent(e)}`,{})},async importJson(t,e){return w(t,`${f}/import`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:e})})},async exportJson(t){const e=await Pe(t),i=await fetch(`${f}/export`,{credentials:"include",headers:e});if(!i.ok)throw new Error("Export failed.");return i.blob()},async publish(t){return w(t,`${f}/publish`,{method:"POST",headers:{}})}},Te=new Me("Site17.ThemeWorkbench.TokenEditorModal",{modal:{type:"sidebar",size:"large"}});class Ti extends J{static{this.styles=o`
    :host {
      display: block;
      padding: 1rem;
      color: #172033;
    }

    .shell {
      display: grid;
      gap: 1rem;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      gap: 1rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .tab[active] {
      font-weight: 700;
    }

    .panel {
      border: 1px solid #d8dbe1;
      border-radius: 0.75rem;
      padding: 1rem;
      background: #fff;
    }

    .meta {
      color: #5f6876;
      font-size: 0.9rem;
    }

    pre {
      margin: 0;
      padding: 1rem;
      overflow: auto;
      background: #f6f7f9;
      border-radius: 0.5rem;
      font-size: 0.85rem;
    }
  `}static{this.properties={activeTab:{type:String},state:{attribute:!1},notice:{attribute:!1},isLoading:{type:Boolean},loadErrorMessage:{type:String},editorOpen:{type:Boolean},editorErrorMessage:{type:String},editorIsSaving:{type:Boolean},editorTitle:{type:String},editorModel:{attribute:!1},editorFocusRelationships:{type:Boolean},semanticEditorOpen:{type:Boolean},semanticEditorErrorMessage:{type:String},semanticEditorIsSaving:{type:Boolean},semanticEditorTitle:{type:String},semanticEditorModel:{attribute:!1},semanticEditorFocusRelationships:{type:Boolean},jsonDraft:{type:String},deleteDialogOpen:{type:Boolean},deleteDialogItem:{attribute:!1},deleteDialogCheck:{attribute:!1},deleteDialogErrorMessage:{type:String},deleteDialogIsChecking:{type:Boolean},deleteDialogIsDeleting:{type:Boolean},renameDialogOpen:{type:Boolean},renameDialogDependents:{attribute:!1},pendingRenameModel:{attribute:!1}}}constructor(){super(),this.activeTab="tokens",this.isLoading=!0,this.loadErrorMessage="",this.editorOpen=!1,this.editorErrorMessage="",this.editorIsSaving=!1,this.editorTitle="Add Primitive",this.editorModel=S(),this.editorFocusRelationships=!1,this.semanticEditorOpen=!1,this.semanticEditorErrorMessage="",this.semanticEditorIsSaving=!1,this.semanticEditorTitle="Add Semantic Token",this.semanticEditorModel=C(),this.semanticEditorFocusRelationships=!1,this.jsonDraft="{}",this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1,this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0,this.relationshipReturnFocusTarget=null}connectedCallback(){super.connectedCallback(),this.loadState()}async loadState(){this.isLoading=!0;try{this.state=await p.getState(this),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice=void 0}catch{this.state=void 0,this.loadErrorMessage="Could not load tokens.",this.notice=void 0}finally{this.isLoading=!1}}async refreshStateAfterNestedEdit(e){await this.loadState(),e&&(this.notice={tone:"positive",message:e})}async savePrimitive(e){const i=e.detail,r=this.getRenameDependents(i);if(this.hasRenamePathChange(i)&&r.length>0){this.pendingRenameModel=i,this.renameDialogDependents=r,this.renameDialogOpen=!0;return}await this.persistPrimitive(i)}async persistPrimitive(e){this.editorIsSaving=!0,this.editorErrorMessage="";try{this.state=await p.savePrimitive(this,e),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.editorErrorMessage="",this.notice={tone:"positive",message:"Primitive saved."},this.editorOpen=!1,this.editorModel=S(),this.editorFocusRelationships=!1,this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0}catch(i){this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0,this.editorErrorMessage=i.message}finally{this.editorIsSaving=!1}}async saveSemantic(e){await this.persistSemantic(e.detail)}async persistSemantic(e){this.semanticEditorIsSaving=!0,this.semanticEditorErrorMessage="";try{this.state=await p.saveSemantic(this,e),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.semanticEditorErrorMessage="",this.notice={tone:"positive",message:"Semantic token saved."},this.semanticEditorOpen=!1,this.semanticEditorModel=C(),this.semanticEditorFocusRelationships=!1,this.restoreRelationshipFocus()}catch(i){this.semanticEditorErrorMessage=i.message}finally{this.semanticEditorIsSaving=!1}}openAddEditor(){this.closeRenameDialog(),this.semanticEditorOpen=!1,this.editorTitle="Add Primitive",this.editorErrorMessage="",this.editorModel=S("color"),this.editorFocusRelationships=!1,this.editorOpen=!0}openAddSemanticEditor(e){this.closeRenameDialog(),this.editorOpen=!1,this.semanticEditorTitle="Add Semantic Token",this.semanticEditorErrorMessage="",this.semanticEditorModel={...C(),...e},this.semanticEditorFocusRelationships=!1,this.semanticEditorOpen=!0}openEditEditor(e,i){this.closeRenameDialog(),this.semanticEditorOpen=!1,this.editorTitle="Edit Primitive",this.editorErrorMessage="",this.editorModel={id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,value:e.value,unit:e.unit,shadow:e.shadow,border:e.border,typography:e.typography,description:e.description},this.editorFocusRelationships=!!i?.focusRelationships,this.editorOpen=!0}openEditSemanticEditor(e,i){this.closeRenameDialog(),this.editorOpen=!1,this.semanticEditorTitle="Edit Semantic Token",this.semanticEditorErrorMessage="",this.semanticEditorModel={id:`semantic:${e.path}`,type:e.type,label:e.label,path:e.path,originalPath:e.path,sourcePath:Bi(e.value)},this.semanticEditorFocusRelationships=!!i?.focusRelationships,this.semanticEditorOpen=!0}openTokenEditor(e,i){if(e.kind==="primitive"&&e.primitive){this.openEditEditor(e.primitive,i);return}e.kind==="semantic"&&e.semantic&&this.openEditSemanticEditor(e.semantic,i)}async openDeleteDialog(e){this.deleteDialogOpen=!0,this.deleteDialogItem=e,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!0;try{this.deleteDialogCheck=await p.getDeleteCheck(this,e.path)}catch(i){console.error("Theme Workbench delete check failed.",{path:e.path,error:i}),this.deleteDialogErrorMessage="Could not check whether this primitive can be deleted."}finally{this.deleteDialogIsChecking=!1}}closeDeleteDialog(){this.deleteDialogIsDeleting||this.resetDeleteDialog()}resetDeleteDialog(){this.deleteDialogOpen=!1,this.deleteDialogItem=void 0,this.deleteDialogCheck=void 0,this.deleteDialogErrorMessage="",this.deleteDialogIsChecking=!1,this.deleteDialogIsDeleting=!1}getRelationshipModel(e){if(!(!e||!this.state))return De(e,this.state.foundationPrimitives,this.state.dependencyGraph,this.state.tokenJson)}getDeleteDialogDependents(){const e=this.deleteDialogItem?.path;if(!e)return this.deleteDialogCheck?.dependents??[];const i=Object.entries(this.state?.dependencyGraph??{}).filter(([,r])=>r.includes(e)).map(([r])=>r).sort((r,n)=>r.localeCompare(n));return i.length>0?i:this.deleteDialogCheck?.dependents??[]}async confirmDelete(){if(!(!this.deleteDialogItem||!this.deleteDialogCheck?.canDelete)){this.deleteDialogIsDeleting=!0,this.deleteDialogErrorMessage="";try{this.state=await p.deletePrimitive(this,this.deleteDialogItem.path),this.jsonDraft=this.state.tokenJson,this.loadErrorMessage="",this.notice={tone:"positive",message:`${this.deleteDialogItem.label} deleted.`},this.resetDeleteDialog()}catch(e){console.error("Theme Workbench delete request failed.",{path:this.deleteDialogItem.path,error:e}),this.deleteDialogErrorMessage=e.message}finally{this.deleteDialogIsDeleting=!1}}}hasRenamePathChange(e){const i=e.originalPath?.trim()??"",r=e.path.trim();return!!i&&!Mi(i,r)}getRenameDependents(e){const i=e.originalPath?.trim();if(!i||!this.hasRenamePathChange(e))return[];const r=Object.entries(this.state?.dependencyGraph??{}).filter(([,s])=>s.includes(i)).map(([s])=>s).sort((s,l)=>s.localeCompare(l));if(r.length===0)return[];const n=Ii(this.state?.tokenJson);return r.map(s=>n.get(s)??k(s))}closeRenameDialog(){this.editorIsSaving||(this.renameDialogOpen=!1,this.renameDialogDependents=[],this.pendingRenameModel=void 0)}async confirmRename(){this.pendingRenameModel&&await this.persistPrimitive(this.pendingRenameModel)}async importJson(){try{this.state=await p.importJson(this,this.jsonDraft),this.jsonDraft=this.state.tokenJson,this.notice={tone:"positive",message:"JSON imported."},this.activeTab="tokens"}catch(e){this.notice={tone:"danger",message:e.message}}}async exportJson(){try{const e=await p.exportJson(this),i=URL.createObjectURL(e),r=document.createElement("a");r.href=i,r.download="theme-workbench-tokens.json",r.click(),URL.revokeObjectURL(i)}catch(e){this.notice={tone:"danger",message:e.message}}}async publish(){try{this.state=await p.publish(this),this.notice={tone:"positive",message:"Generated CSS published."}}catch(e){this.notice={tone:"danger",message:e.message}}}renderTabs(){return a`
      <div class="tabs">
        ${[["tokens","Tokens"],["preview","Preview"],["json","JSON"],["developer","Developer Details"]].map(([i,r])=>a`
            <uui-button
              class="tab"
              ?active=${this.activeTab===i}
              look=${this.activeTab===i?"primary":"secondary"}
              @click=${()=>{this.activeTab=i}}>
              ${r}
            </uui-button>
          `)}
      </div>
    `}get unifiedTokenItems(){const e=(this.state?.foundationPrimitives??[]).map(r=>({id:r.id,kind:"primitive",tokenType:r.type,tokenTypeLabel:q(r),label:r.label,path:r.path,value:r.value,resolvedValue:r.resolvedValue,usageCount:r.usageCount,dependencies:r.dependencies,primitive:r})),i=(this.state?.semanticTokens??[]).map(r=>this.mapSemanticToken(r));return[...e,...i]}async openRelatedTokenModal(e){if(!e)return;const i=await this.getContext(G);i&&i.open(this,Te,{data:{path:e}}).onSubmit().then(async r=>{r?.didSave&&await this.refreshStateAfterNestedEdit(r.message)}).catch(()=>{})}renderTokens(){return a`
      <div class="meta">
        Theme: ${k(this.state?.activeThemeKey??"default")}
      </div>
      <theme-token-list
        .items=${this.unifiedTokenItems}
        .isLoading=${this.isLoading}
        .errorMessage=${this.loadErrorMessage}
        @add-primitive=${()=>this.openAddEditor()}
        @add-semantic=${()=>this.openAddSemanticEditor()}
        @retry-load=${()=>{this.loadState()}}
        @edit-token=${e=>this.openTokenEditor(e.detail)}
        @open-token-relationships=${e=>{this.relationshipReturnFocusTarget=e.detail.origin,this.openTokenEditor(e.detail.item,{focusRelationships:!0})}}
        @delete-primitive=${e=>{this.openDeleteDialog(e.detail)}}>
      </theme-token-list>
    `}renderDeveloper(){return a`
      <details>
        <summary>Show developer details</summary>
        <div class="inline-list">
          <div>
            <strong>Raw token JSON</strong>
            <pre>${this.state?.tokenJson??""}</pre>
          </div>
          <div>
            <strong>Generated CSS</strong>
            <pre>${this.state?.draftCss??""}</pre>
          </div>
          <div>
            <strong>Dependency graph</strong>
            <pre>${JSON.stringify(this.state?.dependencyGraph??{},null,2)}</pre>
          </div>
          <div>
            <strong>Validation messages</strong>
            <pre>${(this.state?.validationMessages??[]).join(`
`)||"None"}</pre>
          </div>
          <div>
            <strong>Build details</strong>
            <pre>Status: ${this.state?.status??""}</pre>
          </div>
        </div>
      </details>
    `}mapSemanticToken(e){return{id:`semantic:${e.path}`,kind:"semantic",tokenType:e.type,tokenTypeLabel:q(e.type),label:e.label,path:e.path,value:e.value,resolvedValue:e.resolvedValue,usageCount:e.usageCount,dependencies:e.dependencies,semantic:e}}renderActivePanel(){switch(this.activeTab){case"tokens":return this.renderTokens();case"preview":return a`<theme-style-preview .draftCss=${this.state?.draftCss??""}></theme-style-preview>`;case"json":return a`
          <token-json-import-export
            .json=${this.jsonDraft}
            @json-change=${e=>{this.jsonDraft=e.detail}}
            @import-json=${()=>{this.importJson()}}
            @export-json=${()=>{this.exportJson()}}>
          </token-json-import-export>
        `;case"developer":return this.renderDeveloper();default:return d}}render(){return a`
      <div class="shell">
        <div class="header">
          <div>
            <h1>Theme Workbench</h1>
            <div class="meta">
              ${this.state?a`Draft updated ${Qt(this.state.updatedDateUtc)}`:"Loading"}
            </div>
          </div>
          <uui-button look="primary" color="positive" @click=${()=>{this.publish()}}>
            Publish generated CSS
          </uui-button>
        </div>

        ${this.notice?a`
              <uui-alert color=${this.notice.tone==="danger"?"danger":"positive"}>
                ${this.notice.message}
              </uui-alert>
            `:d}

        ${this.renderTabs()}
        <div class="panel">
          ${this.activeTab!=="tokens"&&this.isLoading?a`<uui-loader-bar></uui-loader-bar>`:this.renderActivePanel()}
        </div>
      </div>

      <theme-primitive-editor
        .open=${this.editorOpen}
        .embedded=${!1}
        .errorMessage=${this.editorErrorMessage}
        .isSaving=${this.editorIsSaving}
        .title=${this.editorTitle}
        .model=${this.editorModel}
        .focusRelationships=${this.editorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.editorModel.originalPath??"")}
        .existingPaths=${(this.state?.foundationPrimitives??[]).map(e=>e.path)}
        @close-editor=${()=>{this.editorOpen=!1,this.editorErrorMessage="",this.editorModel=S(),this.editorFocusRelationships=!1,this.closeRenameDialog(),this.restoreRelationshipFocus()}}
        @open-related-token=${e=>{this.openRelatedTokenModal(e.detail.path)}}
        @save-primitive=${e=>{this.savePrimitive(e)}}>
      </theme-primitive-editor>

      <theme-semantic-editor
        .open=${this.semanticEditorOpen}
        .embedded=${!1}
        .errorMessage=${this.semanticEditorErrorMessage}
        .isSaving=${this.semanticEditorIsSaving}
        .title=${this.semanticEditorTitle}
        .model=${this.semanticEditorModel}
        .sourceItems=${this.unifiedTokenItems}
        .focusRelationships=${this.semanticEditorFocusRelationships}
        .relationshipModel=${this.getRelationshipModel(this.semanticEditorModel.originalPath??"")}
        .existingPaths=${(this.state?.semanticTokens??[]).map(e=>e.path)}
        @close-editor=${()=>{this.semanticEditorOpen=!1,this.semanticEditorErrorMessage="",this.semanticEditorModel=C(),this.semanticEditorFocusRelationships=!1,this.restoreRelationshipFocus()}}
        @open-related-token=${e=>{this.openRelatedTokenModal(e.detail.path)}}
        @save-semantic=${e=>{this.saveSemantic(e)}}>
      </theme-semantic-editor>

      <theme-primitive-delete-dialog
        .open=${this.deleteDialogOpen}
        .item=${this.deleteDialogItem}
        .check=${this.deleteDialogCheck}
        .dependents=${this.getDeleteDialogDependents()}
        .relationshipModel=${this.getRelationshipModel(this.deleteDialogItem?.path)}
        .errorMessage=${this.deleteDialogErrorMessage}
        .isChecking=${this.deleteDialogIsChecking}
        .isDeleting=${this.deleteDialogIsDeleting}
        @close-delete-dialog=${()=>this.closeDeleteDialog()}
        @confirm-delete=${()=>{this.confirmDelete()}}>
      </theme-primitive-delete-dialog>

      <theme-primitive-rename-dialog
        .open=${this.renameDialogOpen}
        .dependents=${this.renameDialogDependents}
        .path=${this.pendingRenameModel?.path??""}
        .isSaving=${this.editorIsSaving}
        @close-rename-dialog=${()=>this.closeRenameDialog()}
        @confirm-rename=${()=>{this.confirmRename()}}>
      </theme-primitive-rename-dialog>
    `}restoreRelationshipFocus(){const e=this.relationshipReturnFocusTarget;this.relationshipReturnFocusTarget=null,e&&requestAnimationFrame(()=>e.focus())}}customElements.define("theme-workbench-section-view",Ti);function Mi(t,e){return t.localeCompare(e,void 0,{sensitivity:"accent"})===0}function Ii(t){if(!t)return new Map;try{let e=function(n,s){for(const[l,u]of Object.entries(n)){if(!u||typeof u!="object"||Array.isArray(u))continue;const b=Ce(s?`${s}.${l}`:l);if("$type"in u&&"$value"in u){const I=u.$extensions?.themeWorkbench?.label;r.set(b,I||k(b));continue}e(u,b)}};const i=JSON.parse(t),r=new Map;return e(i,""),r}catch{return new Map}}function q(t){const e=typeof t=="string"?t:t.type;switch(e){case"fontWeight":return"Font Weight";case"fontFamily":return"Font Family";default:return e.charAt(0).toUpperCase()+e.slice(1)}}function C(){return{type:"color",label:"",path:"",originalPath:"",sourcePath:""}}function Bi(t){const e=t.match(/^\{([^}]+)\}$/);return e?e[1]:t}class Vi extends J{static{this.properties={modalContext:{attribute:!1},state:{attribute:!1},isLoading:{type:Boolean},loadErrorMessage:{type:String},editorErrorMessage:{type:String},isSaving:{type:Boolean}}}static{this.styles=o`
    :host {
      display: block;
      height: 100%;
      min-height: 0;
      background: #fff;
    }

    .status {
      padding: 1rem;
    }
  `}constructor(){super(),this.state=void 0,this.isLoading=!0,this.loadErrorMessage="",this.editorErrorMessage="",this.isSaving=!1}connectedCallback(){super.connectedCallback(),this.loadState()}async loadState(){this.isLoading=!0,this.loadErrorMessage="";try{this.state=await p.getState(this)}catch(e){this.loadErrorMessage=e.message||"Could not load token.",this.state=void 0}finally{this.isLoading=!1}}get currentPath(){return this.modalContext?.data.path??""}get currentItem(){return H(this.state).find(e=>e.path===this.currentPath)}get relationshipModel(){if(!(!this.state||!this.currentPath))return De(this.currentPath,this.state.foundationPrimitives,this.state.dependencyGraph,this.state.tokenJson)}get primitiveModel(){const e=this.currentItem?.primitive;if(e)return{id:e.id,type:e.type,label:e.label,path:e.path,originalPath:e.path,value:e.value,unit:e.unit,shadow:e.shadow,border:e.border,typography:e.typography,description:e.description}}get semanticModel(){const e=this.currentItem?.semantic;if(e)return{id:`semantic:${e.path}`,type:e.type,label:e.label,path:e.path,originalPath:e.path,sourcePath:_i(e.value)}}close(){this.modalContext?.reject()}async savePrimitive(e){this.isSaving=!0,this.editorErrorMessage="";try{this.state=await p.savePrimitive(this,e.detail),this.modalContext?.setValue({didSave:!0,message:"Primitive saved."}),this.modalContext?.submit()}catch(i){this.editorErrorMessage=i.message}finally{this.isSaving=!1}}async saveSemantic(e){this.isSaving=!0,this.editorErrorMessage="";try{this.state=await p.saveSemantic(this,e.detail),this.modalContext?.setValue({didSave:!0,message:"Semantic token saved."}),this.modalContext?.submit()}catch(i){this.editorErrorMessage=i.message}finally{this.isSaving=!1}}async openRelatedToken(e){const i=await this.getContext(G);!i||!e||i.open(this,Te,{data:{path:e}}).onSubmit().then(async r=>{r?.didSave&&await this.loadState()}).catch(()=>{})}render(){return this.isLoading?a`<div class="status"><uui-loader-bar></uui-loader-bar></div>`:this.loadErrorMessage?a`<div class="status"><uui-alert color="danger">${this.loadErrorMessage}</uui-alert></div>`:this.currentItem?a`
      ${this.currentItem.kind==="primitive"&&this.primitiveModel?a`
            <theme-primitive-editor
              .open=${!0}
              .embedded=${!0}
              .title=${"Edit Primitive"}
              .model=${this.primitiveModel}
              .existingPaths=${(this.state?.foundationPrimitives??[]).map(e=>e.path)}
              .errorMessage=${this.editorErrorMessage}
              .isSaving=${this.isSaving}
              .relationshipModel=${this.relationshipModel}
              .focusRelationships=${!1}
              @close-editor=${()=>this.close()}
              @save-primitive=${e=>{this.savePrimitive(e)}}
              @open-related-token=${e=>{this.openRelatedToken(e.detail.path)}}>
            </theme-primitive-editor>
          `:d}
      ${this.currentItem.kind==="semantic"&&this.semanticModel?a`
            <theme-semantic-editor
              .open=${!0}
              .embedded=${!0}
              .title=${"Edit Semantic Token"}
              .model=${this.semanticModel}
              .sourceItems=${H(this.state)}
              .existingPaths=${(this.state?.semanticTokens??[]).map(e=>e.path)}
              .errorMessage=${this.editorErrorMessage}
              .isSaving=${this.isSaving}
              .relationshipModel=${this.relationshipModel}
              .focusRelationships=${!1}
              @close-editor=${()=>this.close()}
              @save-semantic=${e=>{this.saveSemantic(e)}}
              @open-related-token=${e=>{this.openRelatedToken(e.detail.path)}}>
            </theme-semantic-editor>
          `:d}
    `:a`<div class="status"><uui-alert color="danger">Token not found.</uui-alert></div>`}}customElements.define("theme-workbench-token-editor-modal",Vi);function H(t){const e=(t?.foundationPrimitives??[]).map(r=>({id:r.id,kind:"primitive",tokenType:r.type,tokenTypeLabel:r.type,label:r.label,path:r.path,value:r.value,resolvedValue:r.resolvedValue,usageCount:r.usageCount,dependencies:r.dependencies,primitive:r})),i=(t?.semanticTokens??[]).map(r=>Ri(r));return[...e,...i]}function Ri(t){return{id:`semantic:${t.path}`,kind:"semantic",tokenType:t.type,tokenTypeLabel:t.type,label:t.label,path:t.path,value:t.value,resolvedValue:t.resolvedValue,usageCount:t.usageCount,dependencies:t.dependencies,semantic:t}}function _i(t){const e=t.trim();return e.startsWith("{")&&e.endsWith("}")?e.slice(1,-1):e}
//# sourceMappingURL=theme-workbench.js.map
