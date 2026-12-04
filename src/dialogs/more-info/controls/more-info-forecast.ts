import type { HassEntityState } from "home-assistant-js-websocket";
import type { CSSResultGroup, PropertyValues } from "lit";
import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators";
import { fireEvent } from "../../../common/dom/fire_event";
import { computeEntityPickerDisplay } from "../../../common/entity/compute_entity_name_display";
import "../../../components/ha-state-icon";
import "../../../components/item/ha-list-item-button";
import type { HaListItemButton } from "../../../components/item/ha-list-item-button";
import "../../../components/list/ha-grouped-list";
import { fetchForecastTargets } from "../../../data/forecast";
import type { HASSDomCurrentTargetEvent } from "../../../common/dom/fire_event";
import type { HomeAssistant } from "../../../types";

@customElement("more-info-forecast")
class MoreInfoForecast extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public stateObj?: HassEntityState;

  @state() private _targets?: string[];

  protected willUpdate(changedProperties: PropertyValues<this>): void {
    if (!changedProperties.has("stateObj") || !this.stateObj) {
      return;
    }
    const oldStateObj = changedProperties.get("stateObj") as
      HassEntityState | undefined;
    if (
      oldStateObj?.entity_id !== this.stateObj.entity_id ||
      oldStateObj.state !== this.stateObj.state
    ) {
      this._fetchTargets(this.stateObj.entity_id);
    }
  }

  private async _fetchTargets(provider: string) {
    let targets: string[] = [];
    try {
      targets = (await fetchForecastTargets(this.hass, provider)).map(
        (target) => target.entity_id
      );
    } catch (_err) {
      // The provider was removed
    }
    if (this.stateObj?.entity_id === provider) {
      this._targets = targets.sort();
    }
  }

  protected render() {
    if (!this.hass || !this.stateObj || !this._targets?.length) {
      return nothing;
    }
    return html`
      <ha-grouped-list
        .header=${this.hass.localize(
          "ui.dialogs.more_info_control.forecast.targets"
        )}
      >
        ${this._targets.map((entityId) => {
          const entityState = this.hass.states[entityId];
          if (!entityState) {
            return nothing;
          }
          const { primary, secondary } = computeEntityPickerDisplay(
            {
              entities: this.hass.entities,
              devices: this.hass.devices,
              areas: this.hass.areas,
              floors: this.hass.floors,
              language: this.hass.language,
              translationMetadata: this.hass.translationMetadata,
            },
            entityState
          );
          return html`
            <ha-list-item-button
              .headline=${primary}
              .supportingText=${secondary}
              data-entity-id=${entityId}
              @click=${this._showTarget}
            >
              <ha-state-icon
                slot="start"
                .stateObj=${entityState}
              ></ha-state-icon>
              <span slot="end" class="state"
                >${this.hass.formatEntityState(entityState)}</span
              >
            </ha-list-item-button>
          `;
        })}
      </ha-grouped-list>
    `;
  }

  private _showTarget(ev: HASSDomCurrentTargetEvent<HaListItemButton>) {
    fireEvent(this, "hass-more-info", {
      entityId: ev.currentTarget.dataset.entityId!,
    });
  }

  static styles: CSSResultGroup = css`
    .state {
      white-space: nowrap;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "more-info-forecast": MoreInfoForecast;
  }
}
