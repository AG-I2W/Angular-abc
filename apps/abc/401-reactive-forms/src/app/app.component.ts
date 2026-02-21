import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  imports: [ReactiveFormsModule, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  // Consider using NonNullableFormBuilder if you never set or want to
  // reset any of your controls to a `null` value. Learn more here:
  // <https://angular.dev/guide/forms/typed-forms#nullability>

  protected readonly details = inject(FormBuilder).group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    middleInitial: ['', Validators.maxLength(1)],
    position: ['Sales', Validators.minLength(3)],
    department: [''],
    immediateSupervisor: [''],
    phoneNumber: ['', Validators.pattern(/^\d{3}-\d{3}-\d{4}$/)], // this Pattern validator is to validate Phone Number format should be 888-999-8888
    email: ['', [Validators.email, Validators.required]],
    status: ['Active', Validators.required],

    // we can include one more validator for asnyc in these fields
  });

  protected readonly departments = signal(['HR', 'Payroll']);

  protected saveEmployeeDetails(): void {
    console.log('Form Submitted', this.details.value);
  }

  protected logTheForm(): void {
    console.log('form: ', this.details);
  }


  //this.details is different from this.details.value, this.details is the form group object which contains all the information about the form, including its controls, validators, and current state. On the other hand, this.details.value is an object that contains the current values of all the form controls in the form group. When you access this.details.value, you get an object where each key corresponds to a form control name and each value is the current value of that control.
}
