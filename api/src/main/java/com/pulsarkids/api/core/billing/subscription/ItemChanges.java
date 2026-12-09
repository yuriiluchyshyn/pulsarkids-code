package com.pulsarkids.api.core.billing.subscription;

import com.pulsarkids.api.core.billing.CatalogProducts;
import com.pulsarkids.api.core.billing.Catalog;
import com.pulsarkids.api.model.plans.PlanKind;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.param.InvoiceCreatePreviewParams;
import com.stripe.param.SubscriptionUpdateParams;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * The items of a subscription changed to an order (more children, another period): for the update and for its preview.
 */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ItemChanges {
  /** The lines a subscription needs for an order: the plan's price, and the extra-child line — kept, made, or taken away. */
  public static List<ItemChange> itemChanges(Subscription subscription, Catalog.View view, Catalog.Order order) {
    List<ItemChange> out = new ArrayList<>();
    boolean extraKept = false;
    for (SubscriptionItem item : subscription.getItems().getData()) {
      PlanKind kind = CatalogProducts.kindOf(view, item.getPrice().getProduct());
      if (kind == PlanKind.PAID) {
        out.add(new ItemChange(item.getId(), order.planPriceId(), null, false));
      } else if (kind == PlanKind.EXTRA_CHILD) {
        extraKept = order.extraChildren() > 0;
        out.add(extraKept ? new ItemChange(item.getId(), order.extraPriceId(), (long) order.extraChildren(), false) : new ItemChange(item.getId(), null, null, true));
      }
    }
    if (!extraKept && order.extraChildren() > 0) out.add(new ItemChange(null, order.extraPriceId(), (long) order.extraChildren(), false));
    return out;
  }

  public static SubscriptionUpdateParams.Item updateItem(ItemChange change) {
    SubscriptionUpdateParams.Item.Builder item = SubscriptionUpdateParams.Item.builder();
    if (change.id() != null) item.setId(change.id());
    if (change.deleted()) return item.setDeleted(true).build();
    item.setPrice(change.price());
    if (change.quantity() != null) item.setQuantity(change.quantity());
    return item.build();
  }

  public static InvoiceCreatePreviewParams.SubscriptionDetails.Item previewItem(ItemChange change) {
    InvoiceCreatePreviewParams.SubscriptionDetails.Item.Builder item = InvoiceCreatePreviewParams.SubscriptionDetails.Item.builder();
    if (change.id() != null) item.setId(change.id());
    if (change.deleted()) return item.setDeleted(true).build();
    item.setPrice(change.price());
    if (change.quantity() != null) item.setQuantity(change.quantity());
    return item.build();
  }
}
